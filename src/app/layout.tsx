import type { Metadata } from "next";
import { Urbanist } from "next/font/google";
import "./globals.css";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-urbanist",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CampusPulse AI — One campus. One platform. Smarter solutions.",
  description:
    "AI-powered smart campus operations and student assistance platform for infrastructure issues and lost & found recovery.",
  icons: { icon: "/campuspulse-mark.svg" },
};

const themeScript = `try{var t=localStorage.getItem('campuspulse-theme');if(t==='dark'){document.documentElement.dataset.theme='dark'}}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={urbanist.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
