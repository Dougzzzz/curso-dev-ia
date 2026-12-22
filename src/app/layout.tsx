import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Em Construção | TabNews",
  description:
    "Estamos nesse momento reconstruindo o TabNews, um ambiente na internet pra quem trabalha com tecnologia e precisa consumir conteúdos com valor concreto.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">
        {children}
      </body>
    </html>
  );
}
