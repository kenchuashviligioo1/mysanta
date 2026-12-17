import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Georgian, Noto_Serif_Georgian } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import WhatsAppButton from "@/components/WhatsAppButton";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const georgian = Noto_Sans_Georgian({ subsets: ["georgian"], variable: "--font-georgian" });
const serif = Noto_Serif_Georgian({ subsets: ["georgian"], variable: "--font-serif-georgian" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || "https://mysanta.vercel.app"),
  title: "MySanta — პერსონალური ვიდეო სანტასგან",
  description: "სანტა შენს შვილს სახელით მიმართავს ქართულად. პერსონალური ვიდეო და საჩუქარი ლაპლანდიიდან.",
  openGraph: { title: "MySanta", locale: "ka_GE", type: "website" },
};

export const viewport: Viewport = { themeColor: "#4B1122" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ka" className={`${inter.variable} ${georgian.variable} ${serif.variable}`}>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <Header />
        <div className="flex-1">{children}</div>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}
