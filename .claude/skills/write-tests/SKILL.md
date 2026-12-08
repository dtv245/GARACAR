---
name: write-tests
description: Writes Vitest tests for React components, services, and Route Handlers in this starter. Use when adding behavior, fixing a bug, or strengthening regression coverage.
---

# Write tests

1. Name the observable behavior and the production bug the test should catch. Create a colocated `*.test.ts` or `*.test.tsx` file.
2. For components, render with React Testing Library and a real `QueryClientProvider`; stub only the HTTP boundary. Assert visible text, roles, and user actions.
3. For services, inject a small in-memory `OrderRepository` or equivalent; assert returned values and domain errors. For routes, test validation, status, and JSON envelope while replacing only the external database boundary.
4. Run the targeted test before implementation and confirm it fails for the intended missing behavior: `npm test -- src/features/orders/components/orders-view.test.tsx`.
5. Implement the minimal fix, rerun the targeted test, then `npm test`, `npm run lint`, `npm run build`.
