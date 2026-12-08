import type { Metadata } from "next";
import Link from "next/link";
import { QueryProvider } from "@/components/providers/query-provider";
import "./globals.css";

export const metadata: Metadata = { title: "Fullstack Starter", description: "Order management starter" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body>
    <QueryProvider>
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-4" aria-label="Main navigation">
          <Link href="/" className="font-semibold">Fullstack Starter</Link>
          <Link href="/orders" className="text-sm text-slate-600 hover:text-slate-900">Đơn hàng</Link>
        </nav>
      </header>
      {children}
    </QueryProvider>
  </body></html>;
}
