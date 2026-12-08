---
name: code-review
description: Reviews changes to this full-stack starter. Use for pull requests or when asked to check correctness, security, performance, naming, errors, or tests.
---

# Code review

1. Read `AGENTS.md`, `docs/api.md`, and the diff (`git diff --check && git diff`).
2. Check each changed route: validated input, service/repository separation, safe error JSON, no leaked secret or stack trace.
3. Check each query: bounded work where needed, correct unique keys, no avoidable repeated queries, migration matches schema.
4. Check frontend: Server Component default, client fetch via Query hooks, form validation, loading/empty/error states, accessible labels.
5. Check names, contracts, tests and generated files. Run `npm run lint`, `npm run build`, `npm test`; report findings with file and line, severity and reproduction.
