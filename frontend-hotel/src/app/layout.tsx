import type { Metadata } from "next";
import { Providers } from "./providers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Hotels App",
  description: "Gestion des hébergements - Test FullStack 2025",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body>
        <Providers>
          <Header />
          <main style={{ minHeight: "80vh", padding: "1rem" }}>{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
