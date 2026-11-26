import Link from "next/link";
import { CHAPTERS, chapterHref } from "@/lib/chapters";
import { HeroWave } from "@/components/course/HeroWave";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6">
      <section className="grid items-center gap-8 pb-12 pt-12 sm:pt-16 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="mb-3 font-mono text-sm text-accent">Wellenausbreitung VU 389.232 · TU Wien</div>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-fg sm:text-5xl">
            Die Mathematik der Wellen sehen, nicht nur lesen.
          </h1>
          <p className="prose-wa mt-5 max-w-xl text-fg-2">
            Zu jedem Kapitel des Skriptums gibt es hier interaktive Visualisierungen und Simulationen. Du drehst an
            den Parametern, die Gleichungen rechnen live mit. Es werden ausschließlich die Gleichungen aus dem Skriptum
            verwendet, jeweils mit ihrer Nummer.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={chapterHref(1)}
              className="inline-flex h-10 items-center rounded-lg bg-accent px-4 text-sm font-medium text-white hover:opacity-90"
            >
              Mit Kapitel 1 beginnen
            </Link>
            <a
              href="#kapitel"
              className="inline-flex h-10 items-center rounded-lg border border-border bg-surface px-4 text-sm text-fg hover:bg-surface-2"
            >
              Alle Kapitel
            </a>
          </div>
        </div>
        <HeroWave />
      </section>

      <section id="kapitel" className="scroll-mt-20">
        <h2 className="mb-5 text-sm font-medium uppercase tracking-wide text-fg-3">Kapitel</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CHAPTERS.map((c) => (
            <Link
              key={c.n}
              href={chapterHref(c.n)}
              className="group flex flex-col rounded-xl border border-border bg-surface p-5 transition-colors hover:border-accent"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-sm text-fg-3">Kapitel {c.n}</span>
                <span className="text-fg-3 transition-transform group-hover:translate-x-0.5 group-hover:text-accent">→</span>
              </div>
              <h3 className="text-lg font-semibold tracking-tight text-fg">{c.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-2">{c.topics}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
