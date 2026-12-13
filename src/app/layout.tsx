import type { Metadata } from "next";
import "@fontsource/hind-siliguri/bengali-400.css";
import "@fontsource/hind-siliguri/bengali-500.css";
import "@fontsource/hind-siliguri/bengali-600.css";
import "@fontsource/hind-siliguri/bengali-700.css";
import "@fontsource/hind-siliguri/latin-400.css";
import "@fontsource/hind-siliguri/latin-500.css";
import "@fontsource/hind-siliguri/latin-600.css";
import "@fontsource/hind-siliguri/latin-700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "SEEZ Super 4 Combo | ৪টি প্রিমিয়াম পারফিউম",
  description: "Vampire Blood, Moon Monster এবং দুইটি Love You পারফিউমসহ SEEZ Super 4 Combo। মাত্র 799 টাকায় ফ্রি ডেলিভারি।",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
