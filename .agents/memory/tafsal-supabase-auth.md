---
name: Tafsal Supabase Auth boundary
description: The user chose Supabase Auth without migrating or backfilling account data into Replit PostgreSQL.
---

Use Supabase Auth for registration, sign-in, and browser sessions. Keep Replit account rows read-only; verified email may link an authenticated user to a legacy role or existing order history. Store profile, favorites, and measurements as Supabase Auth user metadata.

**Why:** The user explicitly selected an authentication-only cutover and asked to leave the old Replit database unchanged.

**How to apply:** Do not create or update Replit users/sessions as part of authentication. New Supabase users have no legacy numeric user ID, so workflows that require that foreign key (notably delivered-order review submission) remain unavailable until separately migrated.
