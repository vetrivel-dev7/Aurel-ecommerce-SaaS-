-- ============================================================================
-- AUREL SaaS - Phase 1: Post-Migration Verification Queries (READ-ONLY)
-- File: 001_multitenant_verify.sql
-- Target Database: nova_ecommerce (MySQL 8.0+)
--
-- All queries in this script are strictly READ-ONLY.
-- Run after `001_multitenant_migration.sql` to verify data preservation,
-- constraints, indexes, and cross-table store consistency.
-- ============================================================================

USE `nova_ecommerce`;

-- ----------------------------------------------------------------------------
-- 1. Exact Row Counts Across All Tables (Confirm Zero Data Loss)
-- ----------------------------------------------------------------------------
SELECT 'users' AS table_name, COUNT(*) AS row_count FROM `users`
UNION ALL
SELECT 'stores', COUNT(*) FROM `stores`
UNION ALL
SELECT 'categories', COUNT(*) FROM `categories`
UNION ALL
SELECT 'products', COUNT(*) FROM `products`
UNION ALL
SELECT 'cart_items', COUNT(*) FROM `cart_items`
UNION ALL
SELECT 'wishlist_items', COUNT(*) FROM `wishlist_items`
UNION ALL
SELECT 'addresses', COUNT(*) FROM `addresses`
UNION ALL
SELECT 'orders', COUNT(*) FROM `orders`
UNION ALL
SELECT 'order_items', COUNT(*) FROM `order_items`;

-- ----------------------------------------------------------------------------
-- 2. Verify Backfill Completeness (Must Return 0 for Every Check)
-- ----------------------------------------------------------------------------
SELECT
    (SELECT COUNT(*) FROM `categories` WHERE `store_id` IS NULL OR `store_id` <> 1) AS non_aurel_categories,
    (SELECT COUNT(*) FROM `products` WHERE `store_id` IS NULL OR `store_id` <> 1) AS non_aurel_products,
    (SELECT COUNT(*) FROM `cart_items` WHERE `store_id` IS NULL OR `store_id` <> 1) AS non_aurel_cart_items,
    (SELECT COUNT(*) FROM `wishlist_items` WHERE `store_id` IS NULL OR `store_id` <> 1) AS non_aurel_wishlist_items,
    (SELECT COUNT(*) FROM `orders` WHERE `store_id` IS NULL OR `store_id` <> 1) AS non_aurel_orders;

-- ----------------------------------------------------------------------------
-- 3. Verify `addresses` and `order_items` Do NOT Have `store_id`
-- (Expected: 0 rows)
-- ----------------------------------------------------------------------------
SELECT `TABLE_NAME`, `COLUMN_NAME`
FROM `INFORMATION_SCHEMA`.`COLUMNS`
WHERE `TABLE_SCHEMA` = DATABASE()
  AND `TABLE_NAME` IN ('addresses', 'order_items')
  AND `COLUMN_NAME` = 'store_id';

-- ----------------------------------------------------------------------------
-- 4. Foreign Key Validation (Schema Metadata)
-- ----------------------------------------------------------------------------
SELECT
    rc.`TABLE_NAME`,
    rc.`CONSTRAINT_NAME`,
    kcu.`COLUMN_NAME`,
    rc.`REFERENCED_TABLE_NAME`,
    kcu.`REFERENCED_COLUMN_NAME`,
    rc.`UPDATE_RULE`,
    rc.`DELETE_RULE`
FROM `INFORMATION_SCHEMA`.`REFERENTIAL_CONSTRAINTS` rc
INNER JOIN `INFORMATION_SCHEMA`.`KEY_COLUMN_USAGE` kcu
    ON rc.`CONSTRAINT_SCHEMA` = kcu.`CONSTRAINT_SCHEMA`
    AND rc.`TABLE_NAME` = kcu.`TABLE_NAME`
    AND rc.`CONSTRAINT_NAME` = kcu.`CONSTRAINT_NAME`
WHERE rc.`CONSTRAINT_SCHEMA` = DATABASE()
  AND rc.`TABLE_NAME` IN ('stores', 'categories', 'products', 'cart_items', 'wishlist_items', 'orders', 'order_items', 'addresses')
ORDER BY rc.`TABLE_NAME`, rc.`CONSTRAINT_NAME`, kcu.`ORDINAL_POSITION`;

-- ----------------------------------------------------------------------------
-- 5. Unique & Secondary Index Validation
-- ----------------------------------------------------------------------------
SELECT
    `TABLE_NAME`,
    `INDEX_NAME`,
    `NON_UNIQUE`,
    `SEQ_IN_INDEX`,
    `COLUMN_NAME`
FROM `INFORMATION_SCHEMA`.`STATISTICS`
WHERE `TABLE_SCHEMA` = DATABASE()
  AND `TABLE_NAME` IN ('categories', 'products', 'cart_items', 'wishlist_items', 'orders')
ORDER BY `TABLE_NAME`, `INDEX_NAME`, `SEQ_IN_INDEX`;

-- ----------------------------------------------------------------------------
-- 6. Duplicate Detection Queries (Expected: 0 Rows Each)
-- ----------------------------------------------------------------------------

-- 6a. Duplicate category names within the same store
SELECT `store_id`, `name`, COUNT(*) AS `dup_count`
FROM `categories`
GROUP BY `store_id`, `name`
HAVING COUNT(*) > 1;

-- 6b. Duplicate cart items for the same (user_id, store_id, product_id)
SELECT `user_id`, `store_id`, `product_id`, COUNT(*) AS `dup_count`
FROM `cart_items`
GROUP BY `user_id`, `store_id`, `product_id`
HAVING COUNT(*) > 1;

-- 6c. Duplicate wishlist items for the same (user_id, store_id, product_id)
SELECT `user_id`, `store_id`, `product_id`, COUNT(*) AS `dup_count`
FROM `wishlist_items`
GROUP BY `user_id`, `store_id`, `product_id`
HAVING COUNT(*) > 1;

-- ----------------------------------------------------------------------------
-- 7. Store Ownership & Cross-Store Integrity Validation (Expected: 0 Rows Each)
-- ----------------------------------------------------------------------------

-- 7a. Orphaned store_id references (records referencing non-existent stores)
SELECT 'categories' AS tbl, c.`id`, c.`store_id`
FROM `categories` c
LEFT JOIN `stores` s ON c.`store_id` = s.`id`
WHERE s.`id` IS NULL
UNION ALL
SELECT 'products', p.`id`, p.`store_id`
FROM `products` p
LEFT JOIN `stores` s ON p.`store_id` = s.`id`
WHERE s.`id` IS NULL
UNION ALL
SELECT 'cart_items', ci.`id`, ci.`store_id`
FROM `cart_items` ci
LEFT JOIN `stores` s ON ci.`store_id` = s.`id`
WHERE s.`id` IS NULL
UNION ALL
SELECT 'wishlist_items', wi.`id`, wi.`store_id`
FROM `wishlist_items` wi
LEFT JOIN `stores` s ON wi.`store_id` = s.`id`
WHERE s.`id` IS NULL
UNION ALL
SELECT 'orders', o.`id`, o.`store_id`
FROM `orders` o
LEFT JOIN `stores` s ON o.`store_id` = s.`id`
WHERE s.`id` IS NULL;

-- 7b. Products assigned to a category belonging to a DIFFERENT store
SELECT p.`id` AS product_id, p.`store_id` AS product_store_id,
       p.`category_id`, c.`store_id` AS category_store_id
FROM `products` p
INNER JOIN `categories` c ON p.`category_id` = c.`id`
WHERE p.`store_id` <> c.`store_id`;

-- 7c. Cart items referencing a product belonging to a DIFFERENT store
SELECT ci.`id` AS cart_item_id, ci.`user_id`, ci.`store_id` AS cart_store_id,
       ci.`product_id`, p.`store_id` AS product_store_id
FROM `cart_items` ci
INNER JOIN `products` p ON ci.`product_id` = p.`id`
WHERE ci.`store_id` <> p.`store_id`;

-- 7d. Wishlist items referencing a product belonging to a DIFFERENT store
SELECT wi.`id` AS wishlist_item_id, wi.`user_id`, wi.`store_id` AS wishlist_store_id,
       wi.`product_id`, p.`store_id` AS product_store_id
FROM `wishlist_items` wi
INNER JOIN `products` p ON wi.`product_id` = p.`id`
WHERE wi.`store_id` <> p.`store_id`;

-- 7e. Order items referencing a product from a DIFFERENT store than the parent order
--     (Rows with `oi.product_id IS NULL` are intentionally excluded via INNER JOIN + IS NOT NULL)
SELECT oi.`id` AS order_item_id, oi.`order_id`, o.`store_id` AS order_store_id,
       oi.`product_id`, p.`store_id` AS product_store_id
FROM `order_items` oi
INNER JOIN `orders` o ON oi.`order_id` = o.`id`
INNER JOIN `products` p ON oi.`product_id` = p.`id`
WHERE oi.`product_id` IS NOT NULL
  AND o.`store_id` <> p.`store_id`;

-- 7f. Informational check: Order items where `product_id` IS NULL (e.g. deleted products)
--     Verifies historical order items remain linked to a valid parent order and store.
SELECT oi.`id` AS order_item_id, oi.`order_id`, o.`store_id` AS order_store_id,
       oi.`product_id`, oi.`product_name`, oi.`unit_price`, oi.`quantity`
FROM `order_items` oi
INNER JOIN `orders` o ON oi.`order_id` = o.`id`
WHERE oi.`product_id` IS NULL;

-- ----------------------------------------------------------------------------
-- 8. AUREL Store (id = 1) Ownership Summary
-- ----------------------------------------------------------------------------
SELECT
    s.`id` AS store_id,
    s.`store_name`,
    s.`slug`,
    s.`owner_id`,
    u.`email` AS owner_email,
    u.`role` AS owner_role,
    (SELECT COUNT(*) FROM `categories` WHERE `store_id` = s.`id`) AS category_count,
    (SELECT COUNT(*) FROM `products` WHERE `store_id` = s.`id`) AS product_count,
    (SELECT COUNT(*) FROM `orders` WHERE `store_id` = s.`id`) AS order_count,
    (SELECT COUNT(*) FROM `cart_items` WHERE `store_id` = s.`id`) AS cart_item_count,
    (SELECT COUNT(*) FROM `wishlist_items` WHERE `store_id` = s.`id`) AS wishlist_item_count
FROM `stores` s
INNER JOIN `users` u ON s.`owner_id` = u.`id`
WHERE s.`id` = 1;
