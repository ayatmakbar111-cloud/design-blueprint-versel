---
name: OpenRouter free routing
description: Tafsal AI model routing and free-provider reliability.
---

Use OpenRouter's `openrouter/free` router rather than pinning Tafsal AI features to one free provider. The user chose to keep the free router after the color-advice endpoint timed out; do not switch models without asking. Keep AI requests server-side and classify upstream timeouts as retryable errors.

**Why:** The pinned Gemma free endpoint repeatedly returned provider 429 responses. The user explicitly confirmed keeping `openrouter/free` after the new color-advice calls also timed out during testing.

**How to apply:** When changing Tafsal's AI path, retain zero-cost routing, validate suggestions against supplied product or palette data, and never expose the key to the browser.
