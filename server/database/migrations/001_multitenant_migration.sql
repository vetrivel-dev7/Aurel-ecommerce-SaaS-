-- ============================================================================
-- AUREL SaaS - Phase 1: Multi-Tenant Database Migration
-- File: 001_multitenant_migration.sql
-- Target Database: nova_ecommerce (MySQL 8.0+)
--
-- IMPORTANT:
-- 1. Take a full backup (mysqldump) before executing this script.
-- 2. In MySQL 8, DDL statements (ALTER TABLE, DROP INDEX, CREATE INDEX)
--    trigger an implicit COMMIT and cannot be rolled back by a transaction.
-- 3. Verify that store id = 1 (AUREL, slug = 'aurel') exists in `stores`
--    before running this script.
-- 4. Transitional compatibility: `store_id` uses `NOT NULL DEFAULT 1` so
--    existing single-store AUREL INSERT statements continue working until
--    Phase 2 backend updates are deployed (at which point DEFAULT 1 can be
--    dropped).
-- ============================================================================

USE `nova_ecommerce`;

-- ----------------------------------------------------------------------------
-- STEP 0: Pre-flight safety checks (read-only)
-- Verify store id = 1 exists and no orphaned/conflicting data exists.
-- If store id = 1 is missing or any anomaly count > 0, STOP before Step 1.
-- ----------------------------------------------------------------------------
SELECT `id`, `owner_id`, `store_name`, `slug`
FROM `stores`
WHERE `id` = 1;

SELECT
    (SELECT COUNT(*) FROM `products` p LEFT JOIN `categories` c ON p.`category_id` = c.`id` WHERE p.`category_id` IS NOT NULL AND c.`id` IS NULL) AS `orphaned_product_categories`,
    (SELECT COUNT(*) FROM `cart_items` ci LEFT JOIN `products` p ON ci.`product_id` = p.`id` WHERE p.`id` IS NULL) AS `orphaned_cart_products`,
    (SELECT COUNT(*) FROM `wishlist_items` wi LEFT JOIN `products` p ON wi.`product_id` = p.`id` WHERE p.`id` IS NULL) AS `orphaned_wishlist_products`;

-- ----------------------------------------------------------------------------
-- STEP 1: Add nullable `store_id` columns to tenant-scoped tables
-- ----------------------------------------------------------------------------
ALTER TABLE `categories`
    ADD COLUMN `store_id` INT NULL AFTER `id`;

ALTER TABLE `products`
    ADD COLUMN `store_id` INT NULL AFTER `id`;

ALTER TABLE `cart_items`
    ADD COLUMN `store_id` INT NULL AFTER `user_id`;

ALTER TABLE `wishlist_items`
    ADD COLUMN `store_id` INT NULL AFTER `user_id`;

ALTER TABLE `orders`
    ADD COLUMN `store_id` INT NULL AFTER `user_id`;

-- ----------------------------------------------------------------------------
-- STEP 2: Backfill all existing AUREL records with store_id = 1
-- Note: `id > 0` is included so MySQL Workbench SQL_SAFE_UPDATES = 1 allows
-- the UPDATE without throwing Error 1175.
-- ----------------------------------------------------------------------------
START TRANSACTION;

UPDATE `categories`
SET `store_id` = 1
WHERE `id` > 0 AND `store_id` IS NULL;

UPDATE `products`
SET `store_id` = 1
WHERE `id` > 0 AND `store_id` IS NULL;

UPDATE `cart_items`
SET `store_id` = 1
WHERE `id` > 0 AND `store_id` IS NULL;

UPDATE `wishlist_items`
SET `store_id` = 1
WHERE `id` > 0 AND `store_id` IS NULL;

UPDATE `orders`
SET `store_id` = 1
WHERE `id` > 0 AND `store_id` IS NULL;

COMMIT;

-- ----------------------------------------------------------------------------
-- STEP 3: Enforce NOT NULL (with transitional DEFAULT 1 for AUREL compatibility)
-- ----------------------------------------------------------------------------
ALTER TABLE `categories`
    MODIFY COLUMN `store_id` INT NOT NULL DEFAULT 1;

ALTER TABLE `products`
    MODIFY COLUMN `store_id` INT NOT NULL DEFAULT 1;

ALTER TABLE `cart_items`
    MODIFY COLUMN `store_id` INT NOT NULL DEFAULT 1;

ALTER TABLE `wishlist_items`
    MODIFY COLUMN `store_id` INT NOT NULL DEFAULT 1;

ALTER TABLE `orders`
    MODIFY COLUMN `store_id` INT NOT NULL DEFAULT 1;

-- ----------------------------------------------------------------------------
-- STEP 4: Update uniqueness constraints and supporting indexes
--
-- Note on MySQL 8 FK index dependencies:
-- `cart_items` and `wishlist_items` both have a `UNIQUE KEY user_id (user_id, product_id)`
-- that currently serves as the supporting index for `*_ibfk_1` (user_id -> users.id).
-- We MUST add the new composite unique index `(user_id, store_id, product_id)`
-- BEFORE dropping `user_id`, otherwise MySQL throws ERROR 1553.
-- ----------------------------------------------------------------------------

-- 4a. categories: replace global UNIQUE(name) with UNIQUE(store_id, name)
--     and add composite unique (id, store_id) for same-store product FK.
ALTER TABLE `categories`
    ADD UNIQUE KEY `uq_categories_store_name` (`store_id`, `name`),
    ADD UNIQUE KEY `uq_categories_id_store` (`id`, `store_id`),
    DROP INDEX `name`;

-- 4b. products: add store index and composite unique (id, store_id)
--     for same-store cart/wishlist FKs, plus (category_id, store_id) index.
ALTER TABLE `products`
    ADD KEY `idx_products_store_id` (`store_id`),
    ADD KEY `idx_products_category_store` (`category_id`, `store_id`),
    ADD UNIQUE KEY `uq_products_id_store` (`id`, `store_id`);

-- 4c. cart_items: add new 3-column unique key FIRST, then drop old `user_id` key.
ALTER TABLE `cart_items`
    ADD UNIQUE KEY `uq_cart_user_store_product` (`user_id`, `store_id`, `product_id`),
    ADD KEY `idx_cart_store_id` (`store_id`),
    ADD KEY `idx_cart_product_store` (`product_id`, `store_id`),
    DROP INDEX `user_id`;

-- 4d. wishlist_items: add new 3-column unique key FIRST, then drop old `user_id` key.
ALTER TABLE `wishlist_items`
    ADD UNIQUE KEY `uq_wishlist_user_store_product` (`user_id`, `store_id`, `product_id`),
    ADD KEY `idx_wishlist_store_id` (`store_id`),
    ADD KEY `idx_wishlist_product_store` (`product_id`, `store_id`),
    DROP INDEX `user_id`;

-- 4e. orders: add store index (and store + created_at for store order dashboards).
ALTER TABLE `orders`
    ADD KEY `idx_orders_store_id` (`store_id`),
    ADD KEY `idx_orders_store_created` (`store_id`, `created_at`);

-- ----------------------------------------------------------------------------
-- STEP 5: Add foreign keys for `store_id` and same-store integrity
-- ----------------------------------------------------------------------------

-- 5a. categories -> stores
ALTER TABLE `categories`
    ADD CONSTRAINT `fk_categories_store`
        FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE;

-- 5b. products -> stores AND products(category_id, store_id) -> categories(id, store_id)
--     Note: `products.category_id` is nullable; under MySQL MATCH SIMPLE rules,
--     rows with category_id IS NULL are permitted, while non-null category_id
--     must belong to the exact same store_id. ON UPDATE RESTRICT prevents
--     silently moving a category across stores while products reference it.
ALTER TABLE `products`
    DROP FOREIGN KEY `products_ibfk_1`,
    ADD CONSTRAINT `fk_products_store`
        FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    ADD CONSTRAINT `fk_products_category_store`
        FOREIGN KEY (`category_id`, `store_id`) REFERENCES `categories` (`id`, `store_id`)
        ON DELETE RESTRICT ON UPDATE RESTRICT;

-- 5c. cart_items -> stores AND cart_items(product_id, store_id) -> products(id, store_id)
ALTER TABLE `cart_items`
    DROP FOREIGN KEY `cart_items_ibfk_2`,
    ADD CONSTRAINT `fk_cart_items_store`
        FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    ADD CONSTRAINT `fk_cart_items_product_store`
        FOREIGN KEY (`product_id`, `store_id`) REFERENCES `products` (`id`, `store_id`)
        ON DELETE CASCADE ON UPDATE RESTRICT;

-- 5d. wishlist_items -> stores AND wishlist_items(product_id, store_id) -> products(id, store_id)
ALTER TABLE `wishlist_items`
    DROP FOREIGN KEY `wishlist_items_ibfk_2`,
    ADD CONSTRAINT `fk_wishlist_items_store`
        FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    ADD CONSTRAINT `fk_wishlist_items_product_store`
        FOREIGN KEY (`product_id`, `store_id`) REFERENCES `products` (`id`, `store_id`)
        ON DELETE CASCADE ON UPDATE RESTRICT;

-- 5e. orders -> stores
ALTER TABLE `orders`
    ADD CONSTRAINT `fk_orders_store`
        FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE;
