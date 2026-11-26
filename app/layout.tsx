import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono, Source_Serif_4 } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import { ThemeToggle } from "@/components/course/ThemeToggle";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const serif = Source_Serif_4({ variable: "--font-serif", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Wellenausbreitung interaktiv", template: "%s · Wellenausbreitung interaktiv" },
  description: "Interaktive Visualisierungen und Simulationen zum Skriptum Wellenausbreitung (TU Wien, 389.232).",
};

const themeScript = `try{var t=localStorage.getItem('wa-theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="de"
      className={`${geistSans.variable} ${geistMono.variable} ${serif.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-bg/90 backdrop-blur">
          <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2.5 text-fg">
              <svg width="26" height="18" viewBox="0 0 26 18" aria-hidden>
                <path
                  d="M1 9 C 4 1, 7 1, 10 9 S 16 17, 19 9 S 23 3, 25 9"
                  fill="none"
                  stroke="var(--c-e)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
              <span className="text-[15px] font-semibold tracking-tight">Wellenausbreitung</span>
              <span className="hidden text-sm text-fg-3 sm:inline">interaktiv</span>
            </Link>
            <nav className="flex items-center gap-1 text-sm">
              <Link href="/#kapitel" className="rounded-md px-2.5 py-1.5 text-fg-2 hover:bg-surface-2 hover:text-fg">
                Kapitel
              </Link>
              <ThemeToggle />
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-border py-6 text-center text-xs text-fg-3">
          Lernhilfe zu Wellenausbreitung VU 389.232, TU Wien. Formeln ausschließlich aus dem Skriptum bzw. den
          Vorlesungsfolien.
        </footer>
      </body>
    </html>
  );
}
