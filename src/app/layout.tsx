import type { Metadata, Viewport } from "next";
import { Rajdhani } from "next/font/google";
import "./globals.css";
import { LangSync } from "@/components/LangSync";
import { Cursor } from "@/components/motion/Cursor";
import { RouteTransitionProvider } from "@/components/motion/RouteTransition";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteMenu } from "@/components/SiteMenu";
import { SkipLink } from "@/components/SkipLink";
import { LANG_KEY } from "@/content/lang";
import { site } from "@/content/site";

// Rajdhani para títulos y detalles de la portada.
const rajdhani = Rajdhani({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-rajdhani", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — ${site.role}`, template: `%s — ${site.name}` },
  description: site.description,
  openGraph: { title: site.name, description: site.description, locale: "es_AR", type: "website" },
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark", viewportFit: "cover" };

// Si se había elegido inglés, oculta el HTML en español hasta que LangSync cambia el texto.
// El límite de 3 s evita una página en blanco si el resto del JavaScript no carga.
const langScript = `try{if(localStorage.getItem("${LANG_KEY}")==="en"){var h=document.documentElement;h.lang="en";h.dataset.langPending="";setTimeout(function(){delete h.dataset.langPending},3000)}}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR" className={rajdhani.variable} suppressHydrationWarning>
      <head>
        {/* suppress: algunas extensiones del navegador insertan su propio script en <head> */}
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: langScript }} />
      </head>
      <body>
        <SkipLink />
        <RouteTransitionProvider>
          <SiteMenu />
          <div id="page-content">
            <main id="main" tabIndex={-1} className="outline-none">
              {children}
            </main>
            <SiteFooter />
          </div>
        </RouteTransitionProvider>
        <SmoothScroll />
        <Cursor />
        <LangSync />
      </body>
    </html>
  );
}
