import type { Metadata } from "next";
import { Anton, Be_Vietnam_Pro } from "next/font/google";
import { LandingPage } from "@/features/landing/components/LandingPage";

const display = Anton({
  weight: "400",
  subsets: ["latin", "vietnamese"],
  variable: "--font-display",
});
const body = Be_Vietnam_Pro({
  weight: ["400", "600", "700", "800"],
  style: ["normal", "italic"],
  subsets: ["latin", "vietnamese"],
});

export const metadata: Metadata = {
  title: "Gara ô tô Cường Đạt – Sửa chữa ô tô tại Ân Thi, Hưng Yên",
  description:
    "Bảo dưỡng, sửa máy, điện và đồng sơn ô tô tại Ân Thi, Hưng Yên. Điện thoại 0386 829 366.",
};

export default function HomePage() {
  return (
    <div className={`${display.variable} ${body.className}`}>
      <LandingPage />
    </div>
  );
}
