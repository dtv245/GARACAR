import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return <main className="mx-auto max-w-6xl px-6 py-20">
    <p className="mb-3 text-sm font-medium uppercase tracking-wider text-blue-700">Full-stack starter</p>
    <h1 className="max-w-2xl text-4xl font-bold tracking-tight">Quản lý đơn hàng trong một ứng dụng Next.js</h1>
    <p className="mt-5 max-w-2xl text-slate-600">Giao diện quản trị, API Route Handlers và PostgreSQL qua Prisma.</p>
    <Button asChild className="mt-8"><Link href="/orders">Xem đơn hàng</Link></Button>
  </main>;
}
