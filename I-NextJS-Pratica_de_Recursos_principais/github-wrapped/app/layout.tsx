import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import "./globals.css";

// Fontes otimizadas e auto-hospedadas pelo Next.js durante o build
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Metadados globais aplicados a todas as rotas (com template dinâmico de título)
export const metadata: Metadata = {
  title: {
    default: "GitHub Wrapped",
    template: "%s | GitHub Wrapped",
  },
  description:
    "Transforme sua atividade pública no GitHub em uma retrospectiva interativa em estilo stories.",
};

/*
 * Layout raiz obrigatório do App Router: define <html>, <body>, idioma e fontes.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#E9F1FA] text-slate-900">
        <Header />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
