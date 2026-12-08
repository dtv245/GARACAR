# Fullstack Starter

- Stack: Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, React Hook Form, Zod, Prisma 7, PostgreSQL, Vitest.
- Commands: `npm run dev`, `npm run build`, `npm run lint`, `npm test`, `npm run db:migrate`, `npm run db:generate`.
- Pages and layouts: `src/app`. HTTP routes: `src/app/api`. Business rules: `src/server/services`. Database queries: `src/server/repositories`. Prisma client: `src/server/db`. Feature UI, hooks, API calls, schemas and types: `src/features/<feature>`.
- Name React components in PascalCase; hooks start with `use`; route handler files are `route.ts`; tests are colocated as `*.test.ts(x)`.
- Route handlers parse and validate input, call a service, and return JSON. Services contain business rules. Only repositories query Prisma.
- Keep response errors as `{ error: { code, message } }`; do not expose internal exceptions.
- Never commit `.env` or secrets. Never edit generated files in `src/generated` or an applied migration. Never add or upgrade a major dependency without asking first.
- Before finishing a change, run lint, build and relevant tests. Apply schema changes only through a reviewed migration.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
