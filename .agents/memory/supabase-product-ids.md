---
name: Tafsal Supabase catalog IDs
description: Product ID mapping and review-storage constraints during the Supabase catalog cutover.
---

Supabase keeps its own primary key in `products.id`; the Tafsal API exposes `products.tafsal_id` as `Product.id`. The imported catalog retains the original Replit product IDs, while the legacy Replit catalog remains in place.

**Why:** Existing orders, favorites, and the Replit `tafsal_reviews.product_id` foreign key use the original Tafsal IDs. Reassigning the sample product or changing the API IDs would break those references.

**How to apply:** Keep `tafsal_id` stable and filter catalog reads to non-null `tafsal_id`. Reviews for the imported products can continue to use existing Replit rows. Reviews for new Supabase-only products require a separate review-storage migration or an explicitly approved compatibility write; do not silently write catalog rows back to Replit.
