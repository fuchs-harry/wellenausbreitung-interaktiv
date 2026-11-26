import type { Metadata } from "next";
import { ChapterShellless } from "./shell";
import { Eq, M } from "@/components/math/Tex";
import { Note, Prose, Section, VizCard } from "@/components/course/Course";
import { ExampleFieldMap, ExampleTravelingWave } from "@/components/examples/ExampleViz";

export const metadata: Metadata = { title: "Werkstatt", robots: { index: false } };

/** Hidden reference page that demonstrates every shared building block. */
export default function Page() {
  return (
    <ChapterShellless>
      <Section id="0.1" title="Bausteine">
        <Prose>
          <p>
            Inline-Mathematik: <M>{String.raw`\vec E \perp \vec H`}</M>, Phasor <M>{String.raw`\underline{E}\,\e^{\j\omega t}`}</M>.
          </p>
        </Prose>
        <Eq num="3.11" label="Phasengeschwindigkeit" boxed tex={String.raw`v = \frac{1}{\sqrt{\varepsilon\mu}} = \frac{\omega}{k}`} />
        <VizCard title="Laufende Welle (Muster 1)" eqs={["3.11", "3.13", "3.14"]} observe={["Erhöhe εr: λ wird kürzer.", "Bewege die Maus über den Plot."]}>
          <ExampleTravelingWave />
        </VizCard>
        <VizCard title="Feldkarte (Muster 2)" eqs={[]} observe={["Umschalten zwischen Momentanwert und Betrag."]}>
          <ExampleFieldMap />
        </VizCard>
        <Note kind="merke">Eine HEW besteht aus genau einer E- und genau einer H-Komponente.</Note>
        <Note kind="pruefung">Prüfungsrelevante Bemerkung.</Note>
      </Section>
    </ChapterShellless>
  );
}
