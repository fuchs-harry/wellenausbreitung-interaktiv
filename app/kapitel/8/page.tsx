import type { Metadata } from "next";
import { ChapterShell, Note, Prose, Questions, Section, Sub, VizCard } from "@/components/course/Course";
import { Eq, M } from "@/components/math/Tex";
import { chapter } from "@/lib/chapters";
import { K8Provider } from "@/components/chapters/k8/state";
import { BoundaryCondition } from "@/components/chapters/k8/BoundaryCondition";
import { GraphicalSolution } from "@/components/chapters/k8/GraphicalSolution";
import { Dispersion } from "@/components/chapters/k8/Dispersion";
import { Velocities } from "@/components/chapters/k8/Velocities";
import { ModeProfiles } from "@/components/chapters/k8/ModeProfiles";
import { GuidedWaveMap } from "@/components/chapters/k8/GuidedWaveMap";

export const metadata: Metadata = { title: `Kapitel 8 · ${chapter(8).title}` };

const toc = [
  { id: "8.1", title: "Ebener dielektrischer Wellenleiter" },
  { id: "8.1.1", title: "Die Lösung der Wellengleichung" },
  { id: "8.1.2", title: "Graphische Lösung der Dispersionsgleichung" },
  { id: "8.1.3", title: "Feldbilder" },
];

export default function Page() {
  return (
    <ChapterShell
      n={8}
      toc={toc}
      intro={
        <>
          <p>
            Ein Wellenleiter ganz ohne zweiten Leiter: Eine dielektrische Schicht (<M>{String.raw`\varepsilon_1`}</M>) auf einer
            Metallplatte führt eine Welle, weil das Feld im optisch dünneren Außenraum (<M>{String.raw`\varepsilon_2 < \varepsilon_1`}</M>)
            exponentiell abklingt. Die Randbedingungen an der Grenzfläche liefern eine <strong>transzendente Dispersionsgleichung</strong>,
            die numerisch oder graphisch gelöst wird – daraus folgen Grenzfrequenzen, Dispersion und die Feldbilder. Anwendung: die
            Glasfaser als optischer Wellenleiter.
          </p>
          <p>
            Alle Abbildungen zeigen <strong>denselben Wellenleiter</strong>: Frequenz, Dicke und Permittivitäten sind verknüpft. Startwerte
            aus dem Prüfungsbeispiel „Dielektrischer Wellenleiter“: <M>{String.raw`d = 1\,\text{cm}`}</M>,{" "}
            <M>{String.raw`\varepsilon_{r1} = 2{,}26`}</M>, Luft darüber (<M>{String.raw`\varepsilon_{r2} = 1`}</M>).
          </p>
        </>
      }
    >
      <K8Provider>
        {/* ------------------------------------------------------------ 8.1 */}
        <Section id="8.1" title="Ebener dielektrischer Wellenleiter">
          <Prose>
            <p>
              Auf einer <strong>metallischen, verlustlosen Platte</strong> (Ebene <M>{String.raw`x = 0`}</M>) liegt eine dielektrische
              Schicht der Dicke <M>d</M> (Raum 1: <M>{String.raw`\varepsilon_1, \mu_0`}</M>), darüber Raum 2 (
              <M>{String.raw`\varepsilon_2, \mu_0`}</M>). Handschriftlich auf S. 159: <M>{String.raw`\varepsilon_1 > \varepsilon_2`}</M> und{" "}
              <M>{String.raw`\partial/\partial y \equiv 0`}</M>; die Welle läuft in <M>z</M>-Richtung. Die Zickzack-Linie in der Skizze
              deutet den Weg der Welle an: Sie wird zwischen Metallplatte und Grenzfläche hin- und hergeworfen und bleibt so an die
              Schicht gebunden.
            </p>
          </Prose>

          {/* ------------------------------------------------------------ 8.1.1 */}
          <Sub id="8.1.1" title="Die Lösung der Wellengleichung">
            <Prose>
              <p>
                <strong>Ansatz für TE-Wellen:</strong> Angesetzt wird nur <M>{String.raw`H_z`}</M>. In Raum 1 eine stehende Welle in{" "}
                <M>x</M>, in Raum 2 ein von der Grenzfläche <M>{String.raw`x = d`}</M> weg exponentiell abklingendes Feld; die
                Ausbreitungskonstante <M>{String.raw`k_z`}</M> ist in beiden Räumen dieselbe.
              </p>
            </Prose>
            <Eq
              num="8.1, 8.2"
              label="Ansatz für TE-Wellen"
              tex={String.raw`H_{z1} = A_1\cos(k_{x1}x)\,\e^{-\j k_z z},\qquad H_{z2} = A_2\,\e^{-k_{x2}(x-d)}\,\e^{-\j k_z z}`}
            />
            <Eq
              num="8.3, 8.4"
              label="Separationsbedingungen"
              tex={String.raw`k_{x1}^2 + k_z^2 = \omega^2\varepsilon_1\mu_0 = k_1^2,\qquad -k_{x2}^2 + k_z^2 = \omega^2\varepsilon_2\mu_0 = k_2^2`}
            />
            <Prose>
              <p>
                Damit <M>{String.raw`k_{x1}`}</M> und <M>{String.raw`k_{x2}`}</M> reell sind (stehende Welle in 1, abklingendes Feld in 2),
                muss <M>{String.raw`k_z`}</M> nach (8.3) und (8.4) zwischen <M>{String.raw`\omega\sqrt{\varepsilon_2\mu_0}`}</M> und{" "}
                <M>{String.raw`\omega\sqrt{\varepsilon_1\mu_0}`}</M> liegen – das sind die beiden Geraden im Dispersionsdiagramm (S. 163).
                Einsetzen der Ansätze liefert die modalen Lösungen; nur <M>{String.raw`E_y`}</M>, <M>{String.raw`H_x`}</M> und{" "}
                <M>{String.raw`H_z`}</M> sind von null verschieden:
              </p>
            </Prose>
            <Eq
              label="Modale Lösungen (S. 160)"
              tex={String.raw`\begin{aligned}
\text{Raum 1:}\quad E_{y1} &= -\frac{\j\omega\mu_0}{k_{x1}}A_1\sin(k_{x1}x)\,\e^{-\j k_z z}, & H_{z1} &= A_1\cos(k_{x1}x)\,\e^{-\j k_z z}\\
\text{Raum 2:}\quad E_{y2} &= \frac{\j\omega\mu_0}{k_{x2}}A_2\,\e^{-k_{x2}(x-d)}\,\e^{-\j k_z z}, & H_{z2} &= A_2\,\e^{-k_{x2}(x-d)}\,\e^{-\j k_z z}
\end{aligned}`}
            />
            <Prose>
              <p>
                Die Bedingung an der Metallplatte ist bereits erfüllt: <M>{String.raw`E_{y1} \propto \sin(k_{x1}x)`}</M> verschwindet bei{" "}
                <M>{String.raw`x = 0`}</M> („<M>{String.raw`x = 0`}</M> … schon benutzt“). Bei <M>{String.raw`x = d`}</M> müssen das
                tangentielle E- und das tangentielle H-Feld stetig sein. Das sind <em>zwei</em> Gleichungen für <M>{String.raw`A_2`}</M>;
                beide zugleich gelten nur, wenn die Division die Dispersionsgleichung ergibt.
              </p>
            </Prose>
            <Eq
              label="Randbedingungen bei x = d (S. 161)"
              tex={String.raw`A_2 = -\frac{k_{x2}}{k_{x1}}A_1\sin(k_{x1}d)\ \ (E_{\text{tan}}\ \text{stetig}),\qquad A_2 = A_1\cos(k_{x1}d)\ \ (H_{\text{tan}}\ \text{stetig})`}
            />
            <Eq num="8.5" tex={String.raw`\frac{k_{x2}}{k_{x1}}\tan(k_{x1}d) + 1 = 0`} />
            <Eq
              num="8.6"
              boxed
              label="Dispersionsgleichung"
              tex={String.raw`\sqrt{k_z^2 - \omega^2\varepsilon_2\mu_0}\,\tan\!\Big(d\sqrt{\omega^2\varepsilon_1\mu_0 - k_z^2}\Big) + \sqrt{\omega^2\varepsilon_1\mu_0 - k_z^2} = 0`}
            />
            <VizCard
              title="Die Randbedingung bei x = d wählt k_z aus"
              eqs={["8.3", "8.4", "8.5", "S. 160", "S. 161"]}
              observe={[
                "Verschiebe k_z (Regler oder Klick ins untere Diagramm): A₂ ist hier aus der H-Bedingung gewählt, H_z ist also immer stetig – E_y springt bei x = d.",
                "„TE₁₀ einrasten“: Beide Werte für A₂/A₁ stimmen überein, die linke Seite von (8.5) ist null, der Sprung verschwindet. Nur diskrete k_z sind möglich.",
                "Links (k_z nahe ω√(ε₂µ₀)) wird k_x2 klein und das Feld reicht weit in Raum 2; rechts (nahe ω√(ε₁µ₀)) wird k_x1 klein.",
                "Die Lücken im unteren Diagramm sind Polstellen von tan(k_x1 d) bei k_x1 d = π/2, 3π/2, … – keine Lösungen.",
              ]}
            >
              <BoundaryCondition />
            </VizCard>
            <Note kind="merke" title="Dispersion (handschriftlich S. 161)">
              <p>
                <M>{String.raw`k_z = \omega\sqrt{\mu\varepsilon}`}</M> gilt nicht mehr (galt z. B. bei der HEW)! Das{" "}
                <M>{String.raw`k_z`}</M> des geführten Modus hängt über (8.6) nichtlinear von <M>\omega</M> ab – <strong>Dispersion</strong>.
                (8.6) ist numerisch oder grafisch lösbar.
              </p>
            </Note>
          </Sub>

          {/* ------------------------------------------------------------ 8.1.2 */}
          <Sub id="8.1.2" title="Graphische Lösung der Dispersionsgleichung">
            <Prose>
              <p>
                Mit den Abkürzungen <M>{String.raw`\xi = k_{x1}d`}</M> und <M>{String.raw`\eta = k_{x2}d`}</M> (Achtung: <M>\eta</M> ist
                hier <em>nicht</em> der Mediumswellenwiderstand) wird aus (8.5) eine Kurvenschar in der <M>\xi</M>-<M>\eta</M>-Ebene.
                Addiert man (8.3) und (8.4), fällt <M>{String.raw`k_z`}</M> heraus: <M>{String.raw`k_{x1}^2 + k_{x2}^2 = k_1^2 - k_2^2`}</M>
                – ein Kreis mit dem Radius <M>V</M>. Rezept (S. 163): gegeben <M>d</M> und <M>\omega</M> → Kreis mit Radius{" "}
                <M>V</M> → Schnittpunkt liefert <M>\xi</M> und <M>\eta</M> → <M>{String.raw`k_{x1}`}</M>, <M>{String.raw`k_{x2}`}</M> →{" "}
                <M>{String.raw`k_z`}</M> aus (8.3).
              </p>
            </Prose>
            <Eq num="8.7" boxed label="Kurvenschar (aus 8.5)" tex={String.raw`-\xi\cot\xi = \eta`} />
            <Eq
              num="8.8"
              boxed
              label="Kreis"
              tex={String.raw`\xi^2 + \eta^2 = \omega^2\mu_0 d^2(\varepsilon_1 - \varepsilon_2) = V^2 \quad\Rightarrow\quad V = \frac{2\pi d}{\lambda_0}\sqrt{n_1^2 - n_2^2},\qquad n_1^2 = \varepsilon_{r,1},\ n_2^2 = \varepsilon_{r,2}`}
            />
            <VizCard
              title="Graphische Lösung: Kurvenschar (8.7) und Kreis (8.8)"
              eqs={["8.7", "8.8", "Übung 9"]}
              observe={[
                "Ziehe im Diagramm den Kreis auf (oder nimm den Frequenzregler): Jeder Schnittpunkt mit einem Ast von −ξ cot ξ = η ist ein geführter TE-Modus.",
                "V ≤ π/2: kein Schnittpunkt mit η > 0 – keine geführte Welle. Zwischen π/2 und 3π/2 liegt der Monomodenbereich (Leiste unten).",
                "f, d, εr1 und εr2 wirken nur über V: Doppelte Dicke hat dieselbe Wirkung wie doppelte Frequenz.",
                "TM-Wellen einblenden (Übung 9): Der erste TM-Ast beginnt im Ursprung und wird von jedem Kreis geschnitten.",
              ]}
            >
              <GraphicalSolution />
            </VizCard>
            <Note kind="merke" title="Grenze für Abstrahlung (S. 162)">
              <p>
                <M>{String.raw`V \le \pi/2`}</M>: keine Lösung für <M>{String.raw`\eta > 0`}</M>. Dann klingt das Feld in Raum 2 nicht ab –
                die Welle wird nicht geführt, sondern abgestrahlt.
              </p>
            </Note>
            <Prose>
              <p>
                <strong>Cut-off:</strong> Ein Modus hört auf, geführt zu werden, wenn <M>{String.raw`k_{x2} = 0`}</M> (also{" "}
                <M>{String.raw`\eta = 0`}</M>). Aus (8.7) wird dann <M>{String.raw`(k_{x1}d)\cot(k_{x1}d) = 0`}</M>, und mit (8.8) folgen die
                Grenzfrequenzen. Bei <M>{String.raw`k_{x2} = 0`}</M> ist nach (8.4) <M>{String.raw`k_z = \omega\sqrt{\varepsilon_2\mu_0}`}</M>:
                Jede Dispersionskurve beginnt auf der unteren Geraden.
              </p>
            </Prose>
            <Eq
              num="8.9"
              boxed
              label="Grenzfrequenzen"
              tex={String.raw`k_{x1,m} = \frac{(2m-1)\pi}{2d},\qquad \omega_{c,m} = \frac{(2m-1)\pi}{2d\sqrt{\varepsilon_0\mu_0(\varepsilon_{r1} - \varepsilon_{r2})}},\qquad m = 1, 2, \dots`}
            />
            <VizCard
              title="Dispersionsdiagramm k_z(ω)"
              eqs={["8.3", "8.6", "8.9"]}
              observe={[
                "Jeder Modus startet bei ω_c,m auf der Geraden ω√(ε₂µ₀) (optisch dünner) und nähert sich bei hohen Frequenzen ω√(ε₁µ₀) (optisch dichter).",
                "Die Grenzfrequenzen verhalten sich wie 1 : 3 : 5 … (8.9). Mit d = 1 cm, εr1 = 2,26 liegt ω_c,1/2π bei 6,68 GHz.",
                "Verdopple d: alle Grenzfrequenzen halbieren sich.",
                "Klick ins Diagramm setzt die Frequenz – auch für alle anderen Abbildungen.",
              ]}
            >
              <Dispersion />
            </VizCard>
            <Prose>
              <p>
                Weil <M>{String.raw`k_z`}</M> nicht proportional zu <M>\omega</M> ist, unterscheiden sich Phasen- und Gruppengeschwindigkeit
                (S. 163). Im Dispersionsdiagramm (<M>{String.raw`k_z`}</M> über <M>\omega</M>) ist <M>{String.raw`v_p`}</M> der Kehrwert
                der Steigung der Geraden vom Ursprung zum Kurvenpunkt, <M>{String.raw`v_g`}</M> der Kehrwert der Steigung der Kurve selbst.
              </p>
            </Prose>
            <Eq label="Phasen- und Gruppengeschwindigkeit (S. 163)" tex={String.raw`v_p = \frac{\omega}{k_z},\qquad v_g = \frac{\dd\omega}{\dd k_z}`} />
            <VizCard
              title="Phasen- und Gruppengeschwindigkeit"
              eqs={["S. 163"]}
              caption={<>v_g wird numerisch als Ableitung der gelösten Dispersionskurve k_z(ω) berechnet; c₀ = 1/√(ε₀µ₀).</>}
              observe={[
                "Bei der Grenzfrequenz starten v_p und v_g bei 1/√(ε₂µ₀) – der Modus läuft wie eine Welle im Außenraum.",
                "Mit steigender Frequenz fällt v_p monoton auf 1/√(ε₁µ₀): Das Feld konzentriert sich im Dielektrikum.",
                "v_g (gestrichelt) sinkt kurz unter 1/√(ε₁µ₀) und nähert sich dann von unten – wie auf S. 163.",
              ]}
            >
              <Velocities />
            </VizCard>
          </Sub>

          {/* ------------------------------------------------------------ 8.1.3 */}
          <Sub id="8.1.3" title="Feldbilder">
            <Prose>
              <p>
                S. 164 zeigt <M>{String.raw`E_y`}</M> der ersten drei TE-Wellen: in Raum 1 eine Sinusfunktion (null an der Metallplatte), in
                Raum 2 ein exponentielles Abklingen mit <M>{String.raw`\e^{-k_{x2}(x-d)}`}</M>. Gezeichnet sind sie für{" "}
                <M>{String.raw`\tfrac{\pi}{2} < V < 3\tfrac{\pi}{2}`}</M> (TE<sub>10</sub>), <M>{String.raw`3\tfrac{\pi}{2} < V < 5\tfrac{\pi}{2}`}</M>{" "}
                (TE<sub>20</sub>) und <M>{String.raw`5\tfrac{\pi}{2} < V < 7\tfrac{\pi}{2}`}</M> (TE<sub>30</sub>); dort liegt{" "}
                <M>{String.raw`k_{x1}d`}</M> zwischen <M>{String.raw`\tfrac{\pi}{2}`}</M> und <M>\pi</M>, <M>{String.raw`3\tfrac{\pi}{2}`}</M>{" "}
                und <M>{String.raw`2\pi`}</M> bzw. <M>{String.raw`5\tfrac{\pi}{2}`}</M> und <M>{String.raw`3\pi`}</M>. Wie weit das Feld in
                den Außenraum reicht, misst die Eindringtiefe <M>{String.raw`d_2 = 1/k_{x2}`}</M> (Übung 9).
              </p>
            </Prose>
            <VizCard
              title="Feldbilder E_y(x) der geführten TE-Moden"
              eqs={["S. 160", "S. 164", "Übung 9"]}
              observe={[
                "TE_m0 hat m − 1 Nullstellen im Dielektrikum, an der Metallplatte ist E_y = 0; bei x = d gehen Sinus und Exponentialfunktion glatt ineinander über.",
                "Erhöhe f: Das Feld zieht sich in die Schicht zurück, 1/k_x2 wird kleiner.",
                "Knapp über einer Grenzfrequenz reicht der neue Modus weit in Raum 2 (η klein) – nahe am Übergang zur Abstrahlung.",
              ]}
            >
              <ModeProfiles />
            </VizCard>
            <Note kind="merke" title="Handschriftlich S. 163">
              <p>Höhere Frequenz ⇒ stärkere Führung.</p>
            </Note>
            <Prose>
              <p>
                Die Momentanwerte <M>{String.raw`e_y(x,z,t) = \Re\{E_y(x)\,\e^{-\j k_z z}\,\e^{\j\omega t}\}`}</M> im Längsschnitt zeigen,
                wie die geführte Welle in <M>z</M> läuft: Phasenfronten senkrecht zur Schicht, in Raum 2 mit derselben Phase wie an der
                Grenzfläche, aber abklingender Amplitude.
              </p>
            </Prose>
            <VizCard
              title="Geführte Welle im Längsschnitt (x–z-Ebene)"
              eqs={["S. 160", "8.6"]}
              observe={[
                "Die Welle läuft in z; in x-Richtung steht sie in Raum 1 und klingt in Raum 2 ab.",
                "Wechsle den Modus: Höhere Moden haben mehr Nullstellen in x und ein kleineres k_z (längere Periode in z).",
                "Senke die Frequenz in Richtung ω_c,1: Das Feld reicht immer weiter in Raum 2.",
              ]}
            >
              <GuidedWaveMap />
            </VizCard>
            <Note kind="hinweis" title="Anwendung (S. 164)">
              <p>Glasfaser als optischer Wellenleiter ⇒ Telekommunikation („wird später genau gebracht“).</p>
            </Note>
          </Sub>

          <Questions
            items={[
              {
                q: (
                  <>
                    Prüfungsbeispiel „Dielektrischer Wellenleiter“: Dicke <M>{String.raw`d = 1\,\text{cm}`}</M>,{" "}
                    <M>{String.raw`\varepsilon_r = 2{,}26`}</M> auf einem idealen Leiter, darüber Luft. Bestimmen Sie die
                    Dispersionsgleichung und die Grenzfrequenzen der ersten drei Moden! Skizzieren Sie das Dispersionsdiagramm!
                  </>
                ),
                a: (
                  <p>
                    Dispersionsgleichung (8.6) bzw. graphisch (8.7) mit (8.8). Aus (8.9) mit{" "}
                    <M>{String.raw`\varepsilon_{r1} - \varepsilon_{r2} = 1{,}26`}</M>:{" "}
                    <M>{String.raw`\omega_{c,m}/2\pi = (2m-1)\cdot 6{,}68\,\text{GHz}`}</M>, also 6,68 GHz, 20,0 GHz und 33,4 GHz. Das
                    Dispersionsdiagramm ist die Abbildung „Dispersionsdiagramm k_z(ω)“ mit den Startwerten.
                  </p>
                ),
              },
              {
                q: <>Wie ist die Grenzfrequenz der Grundwelle eines dielektrischen Wellenleiters definiert?</>,
                a: (
                  <p>
                    Durch den Übergang von der geführten Welle zur ungedämpften Abstrahlung in den Raum neben der Platte. Im Skriptum:{" "}
                    <M>{String.raw`k_{x2} = 0`}</M> (cut-off, S. 162), d. h. <M>{String.raw`\eta = 0`}</M> – das Feld in Raum 2 klingt nicht
                    mehr ab.
                  </p>
                ),
              },
              {
                q: (
                  <>
                    Übung 9: Bestimmen Sie graphisch die Grenzfrequenz des TM-Grundmodus. Wie weit dringt die Welle bei{" "}
                    <M>{String.raw`f = 50\,\text{Hz}`}</M>, <M>{String.raw`d = 1\,\text{cm}`}</M>,{" "}
                    <M>{String.raw`\varepsilon_{r1} = 2{,}26`}</M>, <M>{String.raw`\varepsilon_{r2} = 1`}</M> in Raum 2 ein?
                  </>
                ),
                a: (
                  <p>
                    Für TM wird die Dispersionsgleichung zu <M>{String.raw`\eta = \frac{\varepsilon_2}{\varepsilon_1}\,\xi\tan\xi`}</M>. Der
                    erste Ast beginnt im Ursprung und schneidet jeden Kreis (8.8) mit <M>{String.raw`V > 0`}</M>: Der TM-Grundmodus hat keine
                    Grenzfrequenz. Bei 50 Hz ist <M>{String.raw`\xi^2 + \eta^2 \approx 1{,}38\cdot 10^{-16}`}</M>; linearisiert{" "}
                    <M>{String.raw`\eta \approx \frac{\varepsilon_2}{\varepsilon_1}\xi^2`}</M>,{" "}
                    <M>{String.raw`\xi \approx \omega d\sqrt{\mu_0(\varepsilon_1 - \varepsilon_2)}`}</M> und{" "}
                    <M>{String.raw`d_2 = 1/k_{x2} \approx 1{,}633\cdot 10^{14}\,\text{m}`}</M>: formal geführt, praktisch reicht das Feld
                    unbegrenzt in den Außenraum.
                  </p>
                ),
              },
            ]}
          />
        </Section>
      </K8Provider>
    </ChapterShell>
  );
}
