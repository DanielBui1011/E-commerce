import type { Metadata, Viewport } from "next";
import { Alegreya, Grenze_Gotisch } from "next/font/google";
import { SvgFilters } from "@/components/SvgFilters";
import "./globals.css";

const grenze = Grenze_Gotisch({
  subsets: ["vietnamese", "latin"],
  weight: "variable",
  variable: "--font-grenze",
});

const alegreya = Alegreya({
  subsets: ["vietnamese", "latin"],
  weight: "variable",
  variable: "--font-alegreya",
});

export const metadata: Metadata = {
  title: { default: "Chợ giáo trình cũ FTU", template: "%s | Chợ giáo trình cũ FTU" },
  description: "Mua bán giáo trình cũ theo mã môn cho sinh viên Đại học Ngoại thương.",
};

export const viewport: Viewport = { themeColor: "#14201c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${grenze.variable} ${alegreya.variable}`}>
      <body>
        <SvgFilters />
        {children}
      </body>
    </html>
  );
}
