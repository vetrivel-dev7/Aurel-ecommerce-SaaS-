# AUREL SaaS – Phase 1.2: Migration Validation Report

**Database:** `nova_ecommerce` (MySQL `8.0.45`, InnoDB, `utf8mb4` / `utf8mb4_0900_ai_ci`)  
**Validation Date:** 2026-12-10  
**Status:** **READY FOR MANUAL EXECUTION** (after taking a full `mysqldump` backup)

---

## 1. Live Database Pre-Migration Audit (Read-Only)

All checks were executed via read-only `SELECT` and `SHOW CREATE TABLE` queries against `nova_ecommerce`:

| Table | Verified Row Count | Primary Key | Existing Constraints Verified |
| :--- | :---: | :--- | :--- |
| `users` | 6 | `id` (`int`) | `UNIQUE KEY email (email)` |
| `stores` | 1 | `id` (`int`) | `UNIQUE KEY unique_store_slug (slug)`, `fk_stores_owner` |
| `categories` | 7 | `id` (`int`) | `UNIQUE KEY name (name)` |
| `products` | 12 | `id` (`int`) | `products_ibfk_1` (`category_id` → `categories.id`) |
| `cart_items` | 0 | `id` (`int`) | `UNIQUE KEY user_id (user_id, product_id)`, `cart_items_ibfk_1`, `cart_items_ibfk_2` |
| `wishlist_items` | 0 | `id` (`int`) | `UNIQUE KEY user_id (user_id, product_id)`, `wishlist_items_ibfk_1`, `wishlist_items_ibfk_2` |
| `addresses` | 5 | `id` (`int`) | `addresses_ibfk_1` (`user_id` → `users.id`) |
| `orders` | 7 | `id` (`int`) | `orders_ibfk_1` (`user_id` → `users.id`) |
| `order_items` | 8 | `id` (`int`) | `order_items_ibfk_1`, `order_items_ibfk_2` |

### Data Integrity Pre-Checks
- `stores` row `id = 1`: verified (`owner_id = 1`, `store_name = 'AUREL'`, `slug = 'aurel'`, owner `role = 'admin'`).
- Orphaned `products.category_id` references: **0**.
- Products with `category_id IS NULL`: **0**.
- Orphaned `cart_items.product_id` or `wishlist_items.product_id` references: **0**.
- Duplicate `categories.name` rows: **0**.

---

## 2. Issues Discovered & Corrections Made

### Issue 1: `SQL_SAFE_UPDATES = 1` Failure in MySQL Workbench (`Error 1175`)
- **Problem:** In `001_multitenant_migration.sql` Step 2, `UPDATE ... SET store_id = 1 WHERE store_id IS NULL` did not reference a `KEY` column in the `WHERE` clause (because `store_id` is not yet indexed at Step 2). Running the script in MySQL Workbench (where `SQL_SAFE_UPDATES = 1` by default) would fail with `Error Code: 1175`.
- **Correction:** Updated all 5 `UPDATE` statements in Step 2 to `WHERE id > 0 AND store_id IS NULL`, using the `PRIMARY KEY` (`id`).

### Issue 2: Over-permissive `ON UPDATE CASCADE` on Cross-Entity Same-Store FKs
- **Problem:** `fk_products_category_store`, `fk_cart_items_product_store`, and `fk_wishlist_items_product_store` originally used `ON UPDATE CASCADE`, which could allow a `store_id` update on a parent category or product to cascade silently across tenant-owned records.
- **Correction:** Changed `ON UPDATE CASCADE` to `ON UPDATE RESTRICT` on those three composite foreign keys so tenant ownership cannot be silently reassigned while child records exist.

### Issue 3: Pre-Flight Anomaly Checks Missing From Step 0
- **Problem:** Step 0 only checked that `stores.id = 1` existed, without checking for orphaned `category_id` or `product_id` references before DDL began.
- **Correction:** Added read-only pre-flight orphan count queries (`orphaned_product_categories`, `orphaned_cart_products`, `orphaned_wishlist_products`) to Step 0 of `001_multitenant_migration.sql`.

### Issue 4: Rollback Data-Loss Disclaimer
- **Correction:** Strengthened the header warning in `001_multitenant_rollback.sql` to state explicitly that rollback reverses schema changes only and **cannot** restore deleted data or lost multi-tenant store associations.

### Verified Non-Issues (Confirmed Safe)
- **MySQL `ERROR 1553` on `cart_items` and `wishlist_items`:** Both migration and rollback add the replacement unique index (`uq_*_user_store_product` or `user_id`) **before** dropping the old index in the same `ALTER TABLE`, preserving the supporting index for `*_ibfk_1` (`user_id` → `users.id`).
- **Existing AUREL Backend Compatibility:** `store_id` uses `INT NOT NULL DEFAULT 1` temporarily so unmodified `INSERT` statements in `categoryModel.js`, `productModel.js`, `cartModel.js`, `wishlistModel.js`, and `orderModel.js` continue working until Phase 2 updates the models.
- **`addresses` and `order_items`:** Confirmed neither table receives `store_id`.

---

## 3. SQL Execution Order

1. **Backup:** Create a full `mysqldump` backup (see Section 5).
2. **Pre-flight & Migration:** Execute [001_multitenant_migration.sql](file:///c:/nova%20ecommerce%20website/server/database/migrations/001_multitenant_migration.sql):
   - Step 0: Read-only pre-flight checks (`stores.id = 1` present, all orphan counts = `0`).
   - Step 1: Add nullable `store_id INT NULL` to `categories`, `products`, `cart_items`, `wishlist_items`, `orders`.
   - Step 2: Transactional backfill `SET store_id = 1 WHERE id > 0 AND store_id IS NULL`.
   - Step 3: `MODIFY COLUMN store_id INT NOT NULL DEFAULT 1`.
   - Step 4: Update unique constraints and add indexes (`uq_categories_store_name`, `uq_categories_id_store`, `uq_products_id_store`, `uq_cart_user_store_product`, `uq_wishlist_user_store_product`, and `store_id` indexes).
   - Step 5: Add `store_id` and composite same-store foreign keys.
3. **Verification:** Execute [001_multitenant_verify.sql](file:///c:/nova%20ecommerce%20website/server/database/migrations/001_multitenant_verify.sql) (read-only).

---

## 4. Potential Risks

- **MySQL 8 DDL Implicit Commit:** Every `ALTER TABLE` statement triggers an implicit `COMMIT`. If a later `ALTER TABLE` fails, earlier `ALTER TABLE` steps remain committed and cannot be rolled back with `ROLLBACK`.
- **Rollback After Multi-Store Data Creation:** If additional stores are created and share a category `name` with another store, `001_multitenant_rollback.sql` will fail on `ADD UNIQUE KEY name (name)` (`ERROR 1062`) until duplicate category names are resolved.
- **Transitional `DEFAULT 1`:** Leaving `DEFAULT 1` in place after Phase 2 backend changes could mask a missing `store_id` bug in a new store's code; drop the default (`ALTER TABLE ... ALTER COLUMN store_id DROP DEFAULT`) once Phase 2 is deployed.

---

## 5. Required Backup Steps

Run before executing any migration SQL:

```powershell
mysqldump -u root -p --single-transaction --routines --triggers nova_ecommerce > nova_ecommerce_pre_multitenant_backup.sql
```

Verify the backup file is non-empty before proceeding.

---

## 6. Verification Procedure

After running `001_multitenant_migration.sql`, run `001_multitenant_verify.sql` and confirm:
1. **Row counts match pre-migration counts:** `users` = 6, `stores` = 1, `categories` = 7, `products` = 12, `cart_items` = 0, `wishlist_items` = 0, `addresses` = 5, `orders` = 7, `order_items` = 8.
2. **Backfill completeness:** `non_aurel_*` counts are all `0`.
3. **Excluded tables:** `addresses` and `order_items` return `0` rows for `COLUMN_NAME = 'store_id'`.
4. **Constraints & indexes:** All `fk_*` foreign keys and `uq_*` unique keys appear in `INFORMATION_SCHEMA`.
5. **Duplicates & cross-store integrity:** Queries 6a–6c and 7a–7e all return `0` rows.

---

## 7. Readiness Verdict

**Ready for manual execution** after completing the `mysqldump` backup. No live database or application code was modified during this validation.
