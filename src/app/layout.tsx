import type { Metadata } from "next";
import { QueryProvider } from "@/components/providers/query-provider";
import "./globals.css";

export const metadata: Metadata = { title: "Fullstack Starter", description: "Order management starter" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body>
    <QueryProvider>
      {children}
    </QueryProvider>
  </body></html>;
}
