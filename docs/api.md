# API

Base URL: `NEXT_PUBLIC_API_URL` (development: `http://localhost:3000`). Successful order responses use `{ "data": ... }`. Errors use `{ "error": { "code": "...", "message": "..." } }`.

| Method | Path | Success | Request |
| --- | --- | --- | --- |
| GET | `/api/health` | 200 `{ "status": "ok" }` | none |
| GET | `/api/orders` | 200 `{ "data": Order[] }` | none |
| POST | `/api/orders` | 201 `{ "data": Order }` | JSON create input |
| GET | `/api/orders/:id` | 200 `{ "data": Order }` | path `id` |
| PATCH | `/api/orders/:id` | 200 `{ "data": Order }` | JSON with at least one mutable field |
| DELETE | `/api/orders/:id` | 204 empty | path `id` |

Create input: `{ "code": "ORD-001", "customerName": "Lan Nguyen", "totalAmount": "125.50", "status": "PENDING" }`. `status` is optional on create. Allowed statuses: `PENDING`, `PROCESSING`, `COMPLETED`, `CANCELLED`. Amount is a positive decimal string with up to two fraction digits.

An `Order` includes `id`, `code`, `customerName`, `status`, `totalAmount` (string), `createdAt` and `updatedAt` (ISO 8601 strings).

Errors: 400 `INVALID_JSON` or `VALIDATION_ERROR`; 404 `ORDER_NOT_FOUND`; 409 `ORDER_CODE_EXISTS`; 500 `INTERNAL_ERROR`. `/api/health` returns 500 when the database check fails.
