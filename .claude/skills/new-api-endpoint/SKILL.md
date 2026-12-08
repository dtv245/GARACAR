---
name: new-api-endpoint
description: Adds or changes a Next.js Route Handler endpoint. Use when an API path, request contract, or response contract changes.
---

# New API endpoint

1. Record method, path, request Zod schema, success response, and error codes in `docs/api.md`.
2. Write a failing service or route test for the new behavior; run `npm test -- src/server/services src/app/api`.
3. Implement or update the repository query, then service rule. Keep Prisma imports inside `src/server/repositories` or `src/server/db`.
4. Add the Route Handler in `src/app/api/**/route.ts`; validate path and body, call the service, return `NextResponse.json`, and map errors with `errorResponse`.
5. Run `npm test`, `npm run lint`, `npm run build`; use `curl -i http://localhost:3000/api/<path>` for a live check.
