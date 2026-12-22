import Link from "next/link";

export default function OrdersLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-4" aria-label="Main navigation">
        <Link href="/" className="font-semibold">Trang chủ</Link>
        <Link href="/orders" className="text-sm text-slate-600 hover:text-slate-900">Đơn hàng</Link>
      </nav>
    </header>
    {children}
  </>;
}
