import Link from "next/link";
import { ReactNode } from "react";
import { chapter, chapterHref, CHAPTERS } from "@/lib/chapters";

/* Server-compatible building blocks for chapter pages (no hooks). */

const anchor = (id: string) => `s-${id.replace(/\./g, "-")}`;

export type TocEntry = { id: string; title: string };

/**
 * Page frame for one chapter: header, sticky table of contents, prev/next.
 *
 *   <ChapterShell n={3} toc={[{ id: "3.1", title: "Die HEW im idealen Dielektrikum" }, …]}>
 *     <Section id="3.1" title="…">…</Section>
 *   </ChapterShell>
 */
export function ChapterShell({ n, toc, intro, children }: { n: number; toc: TocEntry[]; intro?: ReactNode; children: ReactNode }) {
  const meta = chapter(n);
  const prev = CHAPTERS.find((c) => c.n === n - 1);
  const next = CHAPTERS.find((c) => c.n === n + 1);
  return (
    <div className="mx-auto flex w-full max-w-6xl gap-10 px-4 pb-24 pt-8 sm:px-6 lg:pt-12">
      <aside className="hidden w-56 shrink-0 lg:block">
        <nav className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-2 text-sm">
          <div className="mb-2 text-xs font-medium uppercase tracking-wide text-fg-3">Kapitel {n}</div>
          <ul className="flex flex-col gap-1">
            {toc.map((t) => (
              <li key={t.id}>
                <a href={`#${anchor(t.id)}`} className="flex gap-2 rounded px-1.5 py-1 text-fg-2 hover:bg-surface-2 hover:text-fg">
                  <span className="shrink-0 font-mono text-xs leading-5 text-fg-3">{t.id}</span>
                  <span className="leading-5">{t.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <article className="min-w-0 flex-1">
        <header className="mb-10 border-b border-border pb-8">
          <div className="mb-2 font-mono text-sm text-accent">Kapitel {n}</div>
          <h1 className="text-3xl font-semibold tracking-tight text-fg sm:text-4xl">{meta.title}</h1>
          <p className="mt-3 text-base text-fg-2">{meta.topics}</p>
          <p className="mt-3 text-xs text-fg-3">
            Quelle: {meta.source}. Alle Gleichungen sind mit ihrer Nummer aus dem Skriptum angegeben.
          </p>
          {intro && <div className="prose-wa mt-6">{intro}</div>}
        </header>

        <div className="flex flex-col gap-16">{children}</div>

        <footer className="mt-20 grid grid-cols-2 gap-4 border-t border-border pt-6 text-sm">
          <div>
            {prev && (
              <Link href={chapterHref(prev.n)} className="group block rounded-lg p-2 hover:bg-surface-2">
                <div className="text-fg-3">← Kapitel {prev.n}</div>
                <div className="text-fg group-hover:text-accent">{prev.title}</div>
              </Link>
            )}
          </div>
          <div className="text-right">
            {next && (
              <Link href={chapterHref(next.n)} className="group block rounded-lg p-2 hover:bg-surface-2">
                <div className="text-fg-3">Kapitel {next.n} →</div>
                <div className="text-fg group-hover:text-accent">{next.title}</div>
              </Link>
            )}
          </div>
        </footer>
      </article>
    </div>
  );
}

/** Top-level section, numbered as in the Skriptum. */
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={anchor(id)} className="scroll-mt-20">
      <h2 className="mb-5 flex items-baseline gap-3 text-2xl font-semibold tracking-tight text-fg">
        <span className="font-mono text-lg text-fg-3">{id}</span>
        {title}
      </h2>
      <div className="flex flex-col gap-6">{children}</div>
    </section>
  );
}

/** Sub-section (e.g. 3.1.4). */
export function Sub({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <div id={anchor(id)} className="scroll-mt-20">
      <h3 className="mb-4 flex items-baseline gap-2.5 text-lg font-semibold text-fg">
        <span className="font-mono text-sm text-fg-3">{id}</span>
        {title}
      </h3>
      <div className="flex flex-col gap-5">{children}</div>
    </div>
  );
}

/** Running text in serif. */
export function Prose({ children }: { children: ReactNode }) {
  return <div className="prose-wa">{children}</div>;
}

/**
 * Frame for one interactive visualization.
 *   <VizCard title="Vor- und rücklaufende Welle" eqs={["3.10"]} observe={[…]}>
 *     <TravelingWaves />
 *   </VizCard>
 */
export function VizCard({
  title,
  eqs = [],
  children,
  observe,
  caption,
}: {
  title: string;
  /** Skriptum equation numbers this visualization evaluates, e.g. ["4.1", "4.2"].
   *  Unnumbered formulas: give the source instead, e.g. "Folie 44" (shown verbatim). */
  eqs?: string[];
  children: ReactNode;
  /** "Beobachte" bullet points: what to try and what to notice */
  observe?: ReactNode[];
  caption?: ReactNode;
}) {
  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
        <figcaption className="text-[15px] font-semibold text-fg">{title}</figcaption>
        {eqs.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {eqs.map((e) => (
              <span key={e} className="rounded-md bg-accent-soft px-2 py-0.5 font-mono text-xs text-fg-2">
                {/^\d/.test(e) ? `Gl. (${e})` : e}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-4 px-4 py-4 sm:px-5">{children}</div>
      {(observe?.length || caption) && (
        <div className="border-t border-border bg-surface-2/60 px-4 py-3 text-sm sm:px-5">
          {caption && <div className="mb-2 text-fg-2">{caption}</div>}
          {observe && observe.length > 0 && (
            <>
              <div className="mb-1.5 text-xs font-medium uppercase tracking-wide text-fg-3">Beobachte</div>
              <ul className="flex list-disc flex-col gap-1 pl-5 text-fg-2 marker:text-fg-3">
                {observe.map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </figure>
  );
}

/** Highlighted note. kind: "merke" = key result, "hinweis" = side remark, "pruefung" = exam relevance. */
export function Note({ kind = "merke", title, children }: { kind?: "merke" | "hinweis" | "pruefung"; title?: string; children: ReactNode }) {
  const styles = {
    merke: { bar: "var(--accent)", label: "Merke" },
    hinweis: { bar: "var(--fg-3)", label: "Hinweis" },
    pruefung: { bar: "var(--c-4)", label: "Prüfungsrelevant" },
  }[kind];
  return (
    <aside className="rounded-r-lg border-l-[3px] bg-surface-2/70 px-4 py-3" style={{ borderColor: styles.bar }}>
      <div className="mb-1 text-xs font-medium uppercase tracking-wide text-fg-3">{title ?? styles.label}</div>
      <div className="prose-wa text-[0.98rem]">{children}</div>
    </aside>
  );
}

/** Questions from the Fragenkatalog for self-testing (collapsed answers optional). */
export function Questions({ items }: { items: { q: ReactNode; a?: ReactNode }[] }) {
  return (
    <div className="rounded-xl border border-border bg-surface px-5 py-4">
      <div className="mb-3 text-xs font-medium uppercase tracking-wide text-fg-3">Selbsttest · Fragenkatalog</div>
      <ol className="flex list-decimal flex-col gap-3 pl-5 text-[15px] text-fg">
        {items.map((it, i) => (
          <li key={i}>
            <div>{it.q}</div>
            {it.a && (
              <details className="mt-1 text-fg-2">
                <summary className="cursor-pointer text-sm text-accent">Antwort zeigen</summary>
                <div className="prose-wa mt-1 text-[0.98rem]">{it.a}</div>
              </details>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
