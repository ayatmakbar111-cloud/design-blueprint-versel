---
name: Tafsal theme contrast
description: Dark-mode mapping for the store's fixed brand utility colors.
---

For dark mode, map light plum/blush surfaces to deep-plum backgrounds, text-plum to the soft-pink accent, and text-ink to the light foreground. Keep the product imagery itself unfiltered.

**Why:** The store's custom Tailwind brand colors are literal values, so changing theme variables alone does not update every generated utility and can leave dark text on dark backgrounds.

**How to apply:** When adding new brand-colored utilities or components, verify their computed colors in both themes and add a targeted dark override when the class is backed by a literal color.
