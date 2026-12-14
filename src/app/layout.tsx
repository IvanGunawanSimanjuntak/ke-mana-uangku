import type { Metadata, Viewport } from "next";
import { ToastProvider } from "@/components/toast-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Uangku — Ke Mana Uangku Pergi?",
  description:
    "Catat pemasukan & pengeluaran dalam hitungan detik dan pahami pola belanja lewat grafik yang nyaman dilihat.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f8f7f4",
};

const themeScript = `
(function() {
  try {
    var saved = localStorage.getItem('uangku-theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning className="h-full antialiased">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col selection:bg-emerald-600/20">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
