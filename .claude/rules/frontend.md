---
paths:
  - "src/app/**/page.tsx"
  - "src/components/**"
  - "src/features/**"
  - "src/hooks/**"
---

- Keep pages as Server Components. Add `"use client"` only where state, effects, event handlers or browser APIs are used.
- Fetch client data through TanStack Query hooks in `src/features/<feature>/hooks`; place HTTP calls in `api/` and use `src/lib/api-client.ts`.
- Build forms with React Hook Form and a shared Zod schema; show validation and API errors in the UI.
- Reuse `src/components/ui` primitives before adding new UI dependencies.
