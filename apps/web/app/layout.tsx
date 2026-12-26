import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "./cart-context";

export const metadata: Metadata = {
  title: "Sari Tell | فروشگاه تکنولوژی",
  description: "فروشگاه آنلاین گجت، لوازم دیجیتال و لوازم جانبی در ساری"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body><CartProvider>{children}</CartProvider></body>
    </html>
  );
}
