---
name: new-feature
description: Adds a new end-to-end feature in this Next.js starter. Use when a feature needs a database model, API, client data hook, component, and page.
---

# New feature

1. Read `AGENTS.md`, `docs/architecture.md`, and the existing orders feature. List the new model, API paths, page and user actions.
2. Write failing schema and service tests beside the new files; run `npm test -- src/features/<feature> src/server/services` and confirm the expected failure.
3. Add Zod schema and types in `src/features/<feature>/{schemas,types}`. If persistence changes, use the `db-migration` skill before adding repository queries.
4. Add `src/server/repositories/<feature>.repository.ts`, `src/server/services/<feature>.service.ts`, then thin Route Handlers in `src/app/api/<feature>/route.ts`. Route validation uses `parseJson`; errors use `errorResponse`.
5. Add `api/` calls through `apiRequest`, TanStack Query hooks in `hooks/`, components in `components/`, and a Server Component page in `src/app/<feature>/page.tsx`.
6. Update `docs/api.md`; run `npm test`, `npm run lint`, `npm run build` and exercise the route and page with real data.
