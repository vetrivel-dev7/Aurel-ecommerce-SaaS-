-- ============================================================================
-- AUREL SaaS - Phase 1: Multi-Tenant Migration Rollback
-- File: 001_multitenant_rollback.sql
-- Target Database: nova_ecommerce (MySQL 8.0+)
--
-- IMPORTANT:
-- 1. Take a backup before running any rollback.
-- 2. If new stores were created after migration and two stores share the same
--    category `name`, restoring `UNIQUE KEY name (name)` on `categories` will
--    fail with ERROR 1062 until duplicate category names are resolved.
-- 3. Dropping `store_id` permanently removes tenant ownership metadata from
--    categories, products, cart_items, wishlist_items, and orders. Rollback
--    reverses schema changes only and CANNOT restore deleted data or lost
--    multi-tenant store associations; restore from a mysqldump backup instead
--    if full data recovery is required.
-- 4. In MySQL 8, DDL statements implicitly COMMIT.
-- 5. On `cart_items` and `wishlist_items`, `UNIQUE KEY user_id (user_id, product_id)`
--    must be restored BEFORE dropping `uq_*_user_store_product` so that
--    `*_ibfk_1` (user_id -> users.id) retains a supporting index (avoids ERROR 1553).
-- ============================================================================

USE `nova_ecommerce`;

-- ----------------------------------------------------------------------------
-- PRE-ROLLBACK CHECK (read-only): Detect category names duplicated across stores
-- If this returns rows, resolve duplicates before running the rollback DDL.
-- ----------------------------------------------------------------------------
SELECT `name`, COUNT(*) AS `occurrences`
FROM `categories`
GROUP BY `name`
HAVING COUNT(*) > 1;

-- ----------------------------------------------------------------------------
-- STEP 1: Drop new foreign keys and restore original foreign keys
-- ----------------------------------------------------------------------------

-- 1a. orders
ALTER TABLE `orders`
    DROP FOREIGN KEY `fk_orders_store`;

-- 1b. wishlist_items
ALTER TABLE `wishlist_items`
    DROP FOREIGN KEY `fk_wishlist_items_product_store`,
    DROP FOREIGN KEY `fk_wishlist_items_store`,
    ADD CONSTRAINT `wishlist_items_ibfk_2`
        FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
        ON DELETE CASCADE;

-- 1c. cart_items
ALTER TABLE `cart_items`
    DROP FOREIGN KEY `fk_cart_items_product_store`,
    DROP FOREIGN KEY `fk_cart_items_store`,
    ADD CONSTRAINT `cart_items_ibfk_2`
        FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
        ON DELETE CASCADE;

-- 1d. products
ALTER TABLE `products`
    DROP FOREIGN KEY `fk_products_category_store`,
    DROP FOREIGN KEY `fk_products_store`,
    ADD CONSTRAINT `products_ibfk_1`
        FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`);

-- 1e. categories
ALTER TABLE `categories`
    DROP FOREIGN KEY `fk_categories_store`;

-- ----------------------------------------------------------------------------
-- STEP 2: Restore original unique keys and drop multi-tenant indexes
-- ----------------------------------------------------------------------------

-- 2a. orders
ALTER TABLE `orders`
    DROP INDEX `idx_orders_store_created`,
    DROP INDEX `idx_orders_store_id`;

-- 2b. wishlist_items (add `user_id` unique key BEFORE dropping `uq_wishlist_user_store_product`)
ALTER TABLE `wishlist_items`
    ADD UNIQUE KEY `user_id` (`user_id`, `product_id`),
    DROP INDEX `uq_wishlist_user_store_product`,
    DROP INDEX `idx_wishlist_product_store`,
    DROP INDEX `idx_wishlist_store_id`;

-- 2c. cart_items (add `user_id` unique key BEFORE dropping `uq_cart_user_store_product`)
ALTER TABLE `cart_items`
    ADD UNIQUE KEY `user_id` (`user_id`, `product_id`),
    DROP INDEX `uq_cart_user_store_product`,
    DROP INDEX `idx_cart_product_store`,
    DROP INDEX `idx_cart_store_id`;

-- 2d. products
ALTER TABLE `products`
    DROP INDEX `uq_products_id_store`,
    DROP INDEX `idx_products_category_store`,
    DROP INDEX `idx_products_store_id`;

-- 2e. categories
ALTER TABLE `categories`
    ADD UNIQUE KEY `name` (`name`),
    DROP INDEX `uq_categories_id_store`,
    DROP INDEX `uq_categories_store_name`;

-- ----------------------------------------------------------------------------
-- STEP 3: Drop `store_id` columns
-- ----------------------------------------------------------------------------
ALTER TABLE `orders`
    DROP COLUMN `store_id`;

ALTER TABLE `wishlist_items`
    DROP COLUMN `store_id`;

ALTER TABLE `cart_items`
    DROP COLUMN `store_id`;

ALTER TABLE `products`
    DROP COLUMN `store_id`;

ALTER TABLE `categories`
    DROP COLUMN `store_id`;
