# Fullstack Starter

Ứng dụng mẫu quản lý đơn hàng bằng Next.js App Router, PostgreSQL và Prisma. Giao diện `/orders` đọc và tạo đơn hàng qua API trong cùng ứng dụng.

## Chạy local

Yêu cầu: Node.js 22+, npm, Docker Compose.

```bash
cp .example.env .env
npm install
docker compose up -d
npx prisma migrate dev
npx prisma generate
npm run dev
```

Mở <http://localhost:3000/orders>. API health: <http://localhost:3000/api/health>. PostgreSQL development dùng cổng 5435 và dữ liệu được lưu trong Docker volume.

## Kiểm tra

```bash
npm run lint
npm run build
npm test
docker compose ps
curl -i http://localhost:3000/api/health
```

Kiến trúc: [`docs/architecture.md`](docs/architecture.md). API: [`docs/api.md`](docs/api.md). Quy tắc agent: [`AGENTS.md`](AGENTS.md). Không commit `.env`.
