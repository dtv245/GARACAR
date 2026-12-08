# Architecture

This is one Next.js App Router application. `src/app` holds Server Component pages and layouts. Client components live in `src/features/orders/components`; TanStack Query hooks call `src/features/orders/api`, which uses `src/lib/api-client.ts`.

API requests enter `src/app/api` Route Handlers. Handlers validate with shared Zod schemas, call services for business rules, and use repositories for Prisma queries. The PostgreSQL connection is created in `src/server/db/prisma.ts`. Prisma schema and migrations are in `prisma/`.

`totalAmount` is a PostgreSQL decimal and is serialized as a two-decimal string so JSON does not lose money precision. No authentication is enabled. A future authentication check belongs at the API boundary before calling services.
