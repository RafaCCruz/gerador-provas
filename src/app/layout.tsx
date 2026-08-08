import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Gerador de Provas", description: "Gere provas escolares com IA" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="font-sans bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
