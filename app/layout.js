import "./globals.css";
import { Hind_Siliguri } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { SITE_NAME } from "@/lib/site-config";

const bangla = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata = {
  title: SITE_NAME,
  description: "মুগদা, ঢাকায় ১ম থেকে ৬ষ্ঠ শ্রেণি পর্যন্ত স্কুল ভর্তি কোচিং।",
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn">
      <body className={bangla.className}>
        {children}
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
