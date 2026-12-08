---
paths:
  - "src/app/api/**"
  - "src/server/**"
  - "prisma/**"
---

- Keep the route handler -> service -> repository call chain. Route handlers never import Prisma or contain business rules.
- Validate every body and path parameter with Zod before calling the service.
- Return API errors through `errorResponse`; never include stack traces, SQL, or connection strings in responses.
- Change `prisma/schema.prisma` only with a new reviewed migration. Never modify an applied migration.
- Run the relevant service or route tests after backend changes.
