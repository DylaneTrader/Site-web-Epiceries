import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
// Register GSAP plugins on the client side once
import "@/lib/gsap-plugins";
import Header from "@/components/layout/Header";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Épices & Store — Épicerie en ligne",
  description:
    "Découvrez nos épices, huiles, céréales et produits de qualité. Livraison rapide partout.",
  keywords: ["épicerie", "épices", "bio", "livraison", "produits locaux"],
  openGraph: {
    title: "Épices & Store",
    description: "L'art des épices directement chez vous.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${inter.variable} ${playfair.variable}`}>
      <body>
        <Header />
        <main>{children}</main>
        <footer className="mt-20 border-t border-stone-100 bg-white py-10 text-center text-sm text-stone-400">
          © {new Date().getFullYear()} Épices &amp; Store. Tous droits réservés.
        </footer>
      </body>
    </html>
  );
}
