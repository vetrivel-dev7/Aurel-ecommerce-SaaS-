# AUREL SaaS – Phase 1: Multi-Tenant Migration Notes

**Target Database:** `nova_ecommerce` (MySQL `8.0.45`, InnoDB, `utf8mb4` / `utf8mb4_0900_ai_ci`)  
**Status:** Preparation only — **no migration SQL has been executed**.

---

## 1. Inspected Existing Schema & Constraints

All schema details below were verified directly via read-only `SHOW CREATE TABLE` inspection of `nova_ecommerce` and inspection of `server/models/*.js` and `server/controllers/*.js`.

### Existing Tables Summary

| Table | Primary Key | Existing Unique Indexes | Existing Foreign Keys (Actual Names) |
| :--- | :--- | :--- | :--- |
| `users` | `id` (`int`) | `email` (`email`) | None |
| `stores` | `id` (`int`) | `unique_store_slug` (`slug`) | `fk_stores_owner` (`owner_id` → `users.id`, `ON DELETE RESTRICT ON UPDATE CASCADE`) |
| `categories` | `id` (`int`) | `name` (`name`) | None |
| `products` | `id` (`int`) | None | `products_ibfk_1` (`category_id` → `categories.id`) |
| `cart_items` | `id` (`int`) | `user_id` (`user_id`, `product_id`) | `cart_items_ibfk_1` (`user_id` → `users.id`, `ON DELETE CASCADE`)<br>`cart_items_ibfk_2` (`product_id` → `products.id`, `ON DELETE CASCADE`) |
| `wishlist_items` | `id` (`int`) | `user_id` (`user_id`, `product_id`) | `wishlist_items_ibfk_1` (`user_id` → `users.id`, `ON DELETE CASCADE`)<br>`wishlist_items_ibfk_2` (`product_id` → `products.id`, `ON DELETE CASCADE`) |
| `addresses` | `id` (`int`) | None | `addresses_ibfk_1` (`user_id` → `users.id`, `ON DELETE CASCADE`) |
| `orders` | `id` (`int`) | None | `orders_ibfk_1` (`user_id` → `users.id`) |
| `order_items` | `id` (`int`) | None | `order_items_ibfk_1` (`order_id` → `orders.id`, `ON DELETE CASCADE`)<br>`order_items_ibfk_2` (`product_id` → `products.id`, `ON DELETE SET NULL`) |

### Verified Store Record

- `stores.id = 1`, `owner_id = 1`, `store_name = 'AUREL'`, `slug = 'aurel'`.

---

## 2. Planned Schema Changes (`001_multitenant_migration.sql`)

1. **Add `store_id` (`INT`)** to:
   - `categories`
   - `products`
   - `cart_items`
   - `wishlist_items`
   - `orders`
   *(Excluded as required: `addresses` remains global per user; `order_items` inherits store ownership through `orders`.)*
2. **Backfill all existing rows** in those 5 tables with `store_id = 1` (AUREL).
3. **Enforce `NOT NULL DEFAULT 1` (transitional)** on `store_id` across all 5 tables.
4. **Update uniqueness constraints**:
   - `categories`: drop global `UNIQUE KEY name (name)`, add `UNIQUE KEY uq_categories_store_name (store_id, name)` and `UNIQUE KEY uq_categories_id_store (id, store_id)`.
   - `products`: add `UNIQUE KEY uq_products_id_store (id, store_id)`, `KEY idx_products_store_id (store_id)`, `KEY idx_products_category_store (category_id, store_id)`.
   - `cart_items`: add `UNIQUE KEY uq_cart_user_store_product (user_id, store_id, product_id)` before dropping `UNIQUE KEY user_id (user_id, product_id)`, plus `KEY idx_cart_store_id (store_id)` and `KEY idx_cart_product_store (product_id, store_id)`.
   - `wishlist_items`: add `UNIQUE KEY uq_wishlist_user_store_product (user_id, store_id, product_id)` before dropping `UNIQUE KEY user_id (user_id, product_id)`, plus `KEY idx_wishlist_store_id (store_id)` and `KEY idx_wishlist_product_store (product_id, store_id)`.
   - `orders`: add `KEY idx_orders_store_id (store_id)` and `KEY idx_orders_store_created (store_id, created_at)`.
5. **Enforce store & same-store foreign keys**:
   - `categories.store_id` → `stores.id` (`fk_categories_store`, `ON DELETE RESTRICT ON UPDATE CASCADE`).
   - `products.store_id` → `stores.id` (`fk_products_store`, `ON DELETE RESTRICT ON UPDATE CASCADE`).
   - `products(category_id, store_id)` → `categories(id, store_id)` (`fk_products_category_store`, replacing `products_ibfk_1`, `ON DELETE RESTRICT ON UPDATE RESTRICT`).
   - `cart_items.store_id` → `stores.id` (`fk_cart_items_store`, `ON DELETE CASCADE ON UPDATE CASCADE`).
   - `cart_items(product_id, store_id)` → `products(id, store_id)` (`fk_cart_items_product_store`, replacing `cart_items_ibfk_2`, `ON DELETE CASCADE ON UPDATE RESTRICT`).
   - `wishlist_items.store_id` → `stores.id` (`fk_wishlist_items_store`, `ON DELETE CASCADE ON UPDATE CASCADE`).
   - `wishlist_items(product_id, store_id)` → `products(id, store_id)` (`fk_wishlist_items_product_store`, replacing `wishlist_items_ibfk_2`, `ON DELETE CASCADE ON UPDATE RESTRICT`).
   - `orders.store_id` → `stores.id` (`fk_orders_store`, `ON DELETE RESTRICT ON UPDATE CASCADE`).

---

## 3. Migration Safety Review (MySQL 8)

### A. Foreign Key Index Dependency (`ERROR 1553`)
- In both `cart_items` and `wishlist_items`, `UNIQUE KEY user_id (user_id, product_id)` is the **only** index whose leftmost column is `user_id`.
- `cart_items_ibfk_1` and `wishlist_items_ibfk_1` (`FOREIGN KEY (user_id) REFERENCES users (id)`) depend on that index.
- Dropping `user_id` before adding `uq_*_user_store_product (user_id, store_id, product_id)` would fail with `ERROR 1553: Cannot drop index 'user_id': needed in a foreign key constraint`.
- **Mitigation:** Both the migration and rollback scripts add the replacement unique index **before** dropping the old index in the same `ALTER TABLE` statement.

### B. Nullable `products.category_id` & Composite Foreign Keys
- `products.category_id` is `INT DEFAULT NULL`.
- MySQL InnoDB uses `MATCH SIMPLE` semantics for composite foreign keys: if `category_id` is `NULL`, the composite FK `(category_id, store_id)` → `categories(id, store_id)` is **not** enforced on that row, so uncategorized products remain valid.
- Whenever `category_id` is non-null, MySQL guarantees `products.store_id = categories.store_id`.

### C. Compatibility With Existing Unmodified AUREL Backend
- Existing models (`categoryModel.js`, `productModel.js`, `cartModel.js`, `wishlistModel.js`, `orderModel.js`) do not pass `store_id` in `INSERT` statements yet.
- If `store_id` were `INT NOT NULL` with no default, existing AUREL `INSERT` queries would immediately fail with `ER_NO_DEFAULT_FOR_FIELD` (`1364`).
- **Mitigation:** `store_id` is defined as `INT NOT NULL DEFAULT 1` during Phase 1 so the existing AUREL storefront and COD checkout continue working without code changes. Once Phase 2 updates all backend models to require `store_id` explicitly, drop the transitional default (`ALTER TABLE ... ALTER COLUMN store_id DROP DEFAULT`).

### D. Transaction & DDL Limitations in MySQL 8
- In MySQL 8, **every `ALTER TABLE` statement causes an implicit `COMMIT`**.
- Only the `UPDATE` backfill block in Step 2 is transactional. If a later `ALTER TABLE` fails, earlier `ALTER TABLE` statements remain committed.
- **Mitigation:** Always take a full `mysqldump` backup before running `001_multitenant_migration.sql`, run the Step 0 `stores` pre-flight check first, and use `001_multitenant_rollback.sql` if a schema-level reversal is required.

### E. Rollback Caveats (`001_multitenant_rollback.sql`)
- Rolling back after additional stores have been created is **lossy** for tenant ownership (`store_id` is dropped).
- If two different stores created categories with the same `name`, restoring `UNIQUE KEY name (name)` will fail with `ERROR 1062` until duplicate category names are renamed or removed.

---

## 4. Recommended Execution Order (When Ready)

1. Take a full database backup (`mysqldump`).
2. Run `001_multitenant_migration.sql`.
3. Run `001_multitenant_verify.sql` and confirm:
   - Row counts match pre-migration counts.
   - All backfill, duplicate, and cross-store integrity queries return `0` violations.
   - `addresses` and `order_items` have no `store_id` column.
