---
name: db-migration
description: Safely creates and applies PostgreSQL migrations with Prisma. Use whenever a model, field, index, or relation changes in prisma/schema.prisma.
---

# Database migration

1. Read current schema and `npx prisma migrate status`; confirm `.env` points to the intended development database.
2. Edit `prisma/schema.prisma`. Run `npx prisma validate` and `npx prisma migrate dev --create-only --name descriptive_change`.
3. Read the generated SQL in `prisma/migrations/`; check data loss, nullability, defaults, locks, and indexes before applying it. Do not edit prior applied migrations.
4. Apply with `npx prisma migrate dev`; run `npx prisma generate` and `npx prisma migrate status`.
5. Run `npm test` and `npm run build`. For deployed databases, apply committed migrations with `npx prisma migrate deploy` rather than `migrate dev`.
