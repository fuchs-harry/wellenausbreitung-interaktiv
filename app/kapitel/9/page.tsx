import type { Metadata } from "next";
import { ChapterShell, Note, Prose, Questions, Section, VizCard } from "@/components/course/Course";
import { Eq, M } from "@/components/math/Tex";
import { chapter } from "@/lib/chapters";
import { LineTypes, SymmetricLine } from "@/components/chapters/k9/LineTypes";
import { FillFactor } from "@/components/chapters/k9/FillFactor";
import { ImpedanceAnalysis } from "@/components/chapters/k9/ImpedanceAnalysis";
import { Synthesis } from "@/components/chapters/k9/Synthesis";
import { DispersionViz } from "@/components/chapters/k9/DispersionViz";
import { CutoffViz } from "@/components/chapters/k9/CutoffViz";
import { LossViz } from "@/components/chapters/k9/LossViz";
import { ComparisonTable, LossEquations } from "@/components/chapters/k9/Texts";

export const metadata: Metadata = { title: `Kapitel 9 · ${chapter(9).title}` };

const toc = [
  { id: "9.1", title: "Überblick" },
  { id: "9.2", title: "Grundlagen der Mikrostreifenleitungen" },
  { id: "9.3", title: "Analyse und Synthese" },
  { id: "9.4", title: "Dispersion" },
  { id: "9.5", title: "Obere Grenzfrequenzen" },
  { id: "9.6", title: "Verluste" },
  { id: "9.7", title: "Die symmetrische Streifenleitung" },
];

export default function Page() {
  return (
    <ChapterShell
      n={9}
      toc={toc}
      intro={
        <p>
          Streifenleitungen sind planare Leitungen: ein dünner Metallstreifen auf einem dielektrischen Substrat über einer
          Grundplatte. Sie werden vom VHF-Bereich (30 MHz/10 m – 300 MHz/1 m) bis in den Millimeterwellenbereich (30 GHz/1 cm –
          300 GHz/1 mm) eingesetzt – aktuell etwa auf jedem PC-Motherboard. Weil das Feld der Mikrostreifenleitung teils im
          Substrat und teils in Luft verläuft, ist die Welle keine reine TEM-Welle, sondern eine <em>Quasi-TEM-Welle</em>. Fast
          alles in diesem Kapitel dreht sich deshalb um eine Größe: die effektive Permittivität{" "}
          <M>{String.raw`\varepsilon_\mathrm{eff}`}</M>.
        </p>
      }
    >
      {/* ------------------------------------------------------------ 9.1 */}
      <Section id="9.1" title="Überblick">
        <Prose>
          <p>
            Die Tabelle auf S. 165 vergleicht die Streifenleitung mit Koaxialleitung und Hohlleiter. Ihre Stärken sind Bandbreite,
            Miniaturisierbarkeit, geringes Volumen und die sehr einfache Herstellung und Integration; der Preis sind hohe
            Leitungsdämpfung, niedrige Resonatorgüte, geringe übertragbare Leistung und schlechte Entkopplung benachbarter
            Schaltungsteile.
          </p>
        </Prose>
        <ComparisonTable />
        <Prose>
          <p>
            S. 166 zeigt die gebräuchlichen Querschnitte; die Welle läuft jeweils in <M>z</M>-Richtung, also in die Zeichenebene
            hinein. Als Substrat dienen z. B. FR4, Teflon oder Keramik, Streifen und Grundplatte sind aus Kupfer. Die
            Mikrostreifenleitung wird durch die Streifenbreite <M>w</M>, die Leiterdicke <M>t</M> und die Substratdicke <M>h</M>{" "}
            beschrieben (S. 167) – typisch etwa <M>{String.raw`w \approx 1\,\mathrm{mm}`}</M>, <M>{String.raw`h \approx 0{,}5\,\mathrm{mm}`}</M>.
          </p>
        </Prose>
        <LineTypes />
      </Section>

      {/* ------------------------------------------------------------ 9.2 */}
      <Section id="9.2" title="Grundlagen der Mikrostreifenleitungen">
        <Prose>
          <p>
            Ohne Dielektrikum („luftgefüllte Leitung“) ist eine TEM-Welle möglich. Für ihren Wellenwiderstand gibt S. 168 eine
            Näherungslösung an, die nur vom Formfaktor <M>w/h</M> abhängt:
          </p>
        </Prose>
        <Eq
          num="S. 168"
          label="Näherungslösung, luftgefüllt"
          tex={String.raw`Z_{L,0} \approx \sqrt{\frac{\mu_0}{\varepsilon_0}}\,\frac{1}{2\pi}\,\ln\!\left(\frac{8h}{w} + \frac{w}{4h}\right)`}
        />
        <Prose>
          <p>
            Jetzt kommt das Dielektrikum dazu. Ein Teil des Feldes bleibt in der Luft über dem Streifen, der Rest verläuft im
            Substrat – die Leitung verhält sich so, als wäre sie homogen mit einem Mittelwert <M>{String.raw`\varepsilon_\mathrm{eff}`}</M>{" "}
            gefüllt („Quasi-TEM-Welle“). Wellenwiderstand und Wellenlänge sinken um <M>{String.raw`\sqrt{\varepsilon_\mathrm{eff}}`}</M>,
            und <M>{String.raw`\varepsilon_\mathrm{eff}`}</M> liegt über den Füllfaktor <M>q</M> zwischen 1 und <M>{String.raw`\varepsilon_r`}</M>:
          </p>
        </Prose>
        <Eq
          num="S. 168"
          boxed
          label="Quasi-TEM-Welle"
          tex={String.raw`\begin{gathered}Z_L = \frac{Z_{L,0}}{\sqrt{\varepsilon_\mathrm{eff}}},\qquad \lambda = \frac{\lambda_0}{\sqrt{\varepsilon_\mathrm{eff}}}\\[4pt] \varepsilon_\mathrm{eff} = 1 + q(\varepsilon_r - 1)\end{gathered}`}
        />
        <Eq
          num="S. 168"
          label="Grenzfälle: Mittelwert bzw. Parallelplattenleitung"
          tex={String.raw`\begin{gathered}\frac{w}{h}\to 0:\;\; q \to 0{,}5,\;\; \varepsilon_\mathrm{eff} = \frac{1+\varepsilon_r}{2}\\[4pt] \frac{w}{h}\to\infty:\;\; q\to 1,\;\; \varepsilon_\mathrm{eff} = \varepsilon_r\end{gathered}`}
        />
        <Prose>
          <p>
            Ein sehr schmaler Streifen ist fast ein Linienleiter über dem Substrat – das Feld liegt je zur Hälfte in Luft und im
            Dielektrikum. Ein sehr breiter Streifen ist eine Parallelplattenleitung, deren Feld ganz im Substrat liegt. Wie{" "}
            <M>q</M> dazwischen von <M>w/h</M> abhängt, gibt das Skriptum nur graphisch an (Abb. 9.3, S. 170); die Figuren dieses
            Kapitels verwenden die von dort abgelesene Kurve.
          </p>
        </Prose>
        <VizCard
          title="Füllfaktor: wie viel Feld liegt im Substrat?"
          eqs={["S. 168", "Abb. 9.3"]}
          observe={[
            "Mache den Streifen breit (w/h → 10): die Feldlinien liegen fast nur noch im Substrat, q wächst Richtung 1.",
            "Mache ihn schmal (w/h → 0,1): viele Feldlinien laufen durch die Luft, q nähert sich 0,5 – εeff dem Mittelwert (1 + εr)/2.",
            "Die Skala zeigt die lineare Beziehung εeff = 1 + q(εr − 1): Der Punkt kann nur im markierten Bereich 0,5 ≤ q ≤ 1 liegen.",
          ]}
          caption="Feldbild qualitativ (gezeichnet, nicht berechnet); q aus Abb. 9.3 abgelesen."
        >
          <FillFactor />
        </VizCard>
        <Prose>
          <p>
            Mit <M>{String.raw`Z_{L,0}(w/h)`}</M> und <M>{String.raw`q(w/h)`}</M> ist die <em>Analyse</em> einer gegebenen Leitung
            ein direkter Rechenweg: aus <M>w/h</M> folgen <M>{String.raw`Z_{L,0}`}</M> und <M>q</M>, daraus{" "}
            <M>{String.raw`\varepsilon_\mathrm{eff}`}</M> und schließlich <M>{String.raw`Z_L`}</M>. Breite Streifen haben kleine,
            schmale große Wellenwiderstände; technisch machbar sind einige Ω bis wenige 100 Ω (S. 174).
          </p>
        </Prose>
        <VizCard
          title="Analyse: Wellenwiderstand über w/h"
          eqs={["S. 168", "Abb. 9.3"]}
          observe={[
            "Ziehe im Diagramm: ZL liegt immer um den Faktor √εeff unter ZL,0 der luftgefüllten Leitung.",
            "Vergleiche die gestrichelte Näherungslösung mit der Kurve aus Abb. 9.3: bis w/h ≈ 1 stimmen sie auf wenige Prozent überein, für breite Streifen weicht die Näherung stark ab (und steigt sogar wieder an).",
            "Suche die 50-Ω-Linie für εr = 4,325 (FR4 der Übung): sie wird bei w/h knapp unter 2 erreicht.",
          ]}
        >
          <ImpedanceAnalysis />
        </VizCard>
        <Note kind="hinweis" title="Handschriftlich auf S. 174">
          <p>
            In Abb. 9.4 (<M>{String.raw`\sqrt{\varepsilon_\mathrm{eff}}`}</M> über <M>w/h</M>) nähert sich die Kurve für{" "}
            <M>{String.raw`\varepsilon_r = 90`}</M> bei breiten Streifen dem Grenzwert <M>{String.raw`\sqrt{90} = 9{,}49`}</M> – „stimmt
            fast genau“. Bei schmalen Streifen „weicht [sie] noch ein wenig ab“ vom Grenzwert{" "}
            <M>{String.raw`\sqrt{(90+1)/2} = 6{,}75`}</M>: die Grenzfälle gelten erst für <M>{String.raw`w/h \to 0`}</M> bzw.{" "}
            <M>{String.raw`w/h \to \infty`}</M>.
          </p>
        </Note>
      </Section>

      {/* ------------------------------------------------------------ 9.3 */}
      <Section id="9.3" title="Analyse und Synthese von Mikrostreifenleitungen">
        <Prose>
          <p>
            In der Praxis ist die Aufgabe umgekehrt: gegeben sind <M>{String.raw`\varepsilon_r`}</M> und der gewünschte
            Wellenwiderstand <M>{String.raw`Z_L`}</M>, gesucht ist die Streifenbreite. Das Problem: um im Nomogramm{" "}
            <M>w/h</M> abzulesen, braucht man <M>{String.raw`Z_{L,0} = Z_L\sqrt{\varepsilon_\mathrm{eff}}`}</M> – aber{" "}
            <M>{String.raw`\varepsilon_\mathrm{eff}`}</M> hängt selbst von <M>w/h</M> ab. Die <em>iterative graphische Methode</em>{" "}
            (S. 169) startet deshalb mit der gröbsten Schätzung <M>{String.raw`\varepsilon_\mathrm{eff} = \varepsilon_r`}</M> und
            verbessert sie Schritt für Schritt:
          </p>
          <ol className="ml-6 list-decimal">
            <li>
              Setze <M>{String.raw`\varepsilon_\mathrm{eff} = \varepsilon_r`}</M>.
            </li>
            <li>
              <M>{String.raw`Z_{L,0} = Z_L\sqrt{\varepsilon_\mathrm{eff}}`}</M>.
            </li>
            <li>Bestimme w/h aus Abbildung 9.3.</li>
            <li>Bestimme q aus Abbildung 9.3.</li>
            <li>
              Berechne <M>{String.raw`\varepsilon_\mathrm{eff} = 1 + q(\varepsilon_r - 1)`}</M> (oder lies{" "}
              <M>{String.raw`\sqrt{\varepsilon_\mathrm{eff}}`}</M> aus Abb. 9.4 ab).
            </li>
            <li>Gehe zu 2.</li>
          </ol>
        </Prose>
        <VizCard
          title="Synthese mit dem Nomogramm Abb. 9.3"
          eqs={["S. 168", "S. 169", "Abb. 9.3"]}
          observe={[
            "Klicke „Nächster Schritt“: jeder Durchlauf zeichnet die Ablesewege wie die roten Linien auf S. 170 – senkrecht zur ZL,0-Kurve, waagrecht zu w/h und zur q-Kurve.",
            "Der erste Durchlauf überschätzt εeff (= εr) und damit ZL,0 – der Streifen wird zu schmal. Schon der zweite Durchlauf liegt fast richtig, danach ändert sich kaum noch etwas.",
            "Vergleiche mit den Ergebnissen der Übung und der Programme (S. 172/173): graphische Ablesung und Programme unterscheiden sich um einige Prozent.",
          ]}
          caption="Kurven aus Abb. 9.3 abgelesen (Übung Abb. 18). Abbruch, sobald sich w/h um weniger als 0,5 % ändert."
        >
          <Synthesis />
        </VizCard>
        <Note kind="hinweis">
          <p>
            „Heute ist diese Berechnung in jeder Schaltungs-Simulations-Software enthalten“ (handschriftlich S. 169), z. B.
            Microwave Office, Serenade, ADS; S. 172/173 zeigen die Programme TRL und LineCalc mit genau solchen Aufgaben.
          </p>
        </Note>
        <Note kind="pruefung">
          <p>
            Übung 14 und eine Prüfungsaufgabe („Dimensionieren Sie eine 50-Ω-Mikrostreifenleitung bei 9 GHz mit Hilfe des
            abgebildeten Nomogramms … Al₂O₃-Keramik, <M>{String.raw`\varepsilon_r = 9`}</M>, <M>{String.raw`h = 0{,}8\,\mathrm{mm}`}</M>.
            Erklären Sie jeden Schritt!“) verlangen genau dieses Verfahren – beide sind oben als Voreinstellung hinterlegt.
          </p>
        </Note>
      </Section>

      {/* ------------------------------------------------------------ 9.4 */}
      <Section id="9.4" title="Dispersion">
        <Prose>
          <p>
            Die bisherigen Formeln sind frequenzunabhängig. Gemessen steigt <M>{String.raw`\varepsilon_\mathrm{eff}`}</M> aber mit der
            Frequenz an (S. 175, drei Leitungen auf <M>{String.raw`h = 0{,}65\,\mathrm{mm}`}</M>, <M>{String.raw`\varepsilon_r = 10{,}1`}</M>):
            ausgehend vom statischen Wert zwischen <M>{String.raw`(\varepsilon_r+1)/2`}</M> und <M>{String.raw`\varepsilon_r`}</M>{" "}
            wandert er mit wachsender Frequenz in Richtung <M>{String.raw`\varepsilon_r`}</M> – „das Feld zieht sich ins Substrat zurück“.
            Damit hängt <M>{String.raw`\lambda = \lambda_0/\sqrt{\varepsilon_\mathrm{eff}}`}</M> nicht mehr nur über{" "}
            <M>{String.raw`\lambda_0`}</M> von der Frequenz ab: die Mikrostreifenleitung ist dispersiv. Eine Formel
            dafür gibt das Skriptum nicht an; die Figur verwendet die von S. 175 abgelesenen Kurven.
          </p>
        </Prose>
        <VizCard
          title="Gemessene Dispersion εeff(f)"
          eqs={["S. 175", "S. 168"]}
          observe={[
            "Alle drei Kurven steigen mit f – Richtung εr = 10,1, weg vom Mittelwert (εr + 1)/2.",
            "Der breite 31-Ω-Streifen (A) hat das größte εeff, der schmale 71-Ω-Streifen (C) das kleinste – wie es der Füllfaktor erwarten lässt.",
            "Die kleinen Punkte bei f = 0 sind die statischen Werte, die das Nomogramm-Verfahren aus 9.3 für dieselben Leitungen liefert: sie treffen die Messkurven auf etwa 1 %.",
            "Schiebe f: der aus εeff zurückgerechnete Füllfaktor q steigt, im Querschnitt reichen weniger Feldlinien in die Luft.",
          ]}
          caption="Kurven „1“ (εr = 10,1) von S. 175 abgelesen; Feldbild qualitativ."
        >
          <DispersionViz />
        </VizCard>
      </Section>

      {/* ------------------------------------------------------------ 9.5 */}
      <Section id="9.5" title="Obere Grenzfrequenzen">
        <Prose>
          <p>
            Nach oben ist die Mikrostreifenleitung durch zwei Grenzfrequenzen beschränkt (S. 176).{" "}
            <M>{String.raw`f_{c,\mathrm{TEM}}`}</M> gehört zu einer Oberflächenwelle – handschriftlich: „Oberflächenwelle ⇒
            Abstrahlung ⇒ Verluste“. <M>{String.raw`f_{c,\mathrm{QTEM}}`}</M> ist die Grenze für den „Quasi-TEM-Modus“. Beide sind
            umgekehrt proportional zu den Abmessungen: für hohe Frequenzen braucht man dünne Substrate.
          </p>
        </Prose>
        <Eq num="9.1" boxed label="Oberflächenwelle" tex={String.raw`\begin{gathered}f_{c,\mathrm{TEM}} = \frac{c}{4h\sqrt{\varepsilon_r - 1}}\\[4pt] \Rightarrow\quad h_\mathrm{max} = \frac{\lambda_0}{4\sqrt{\varepsilon_r - 1}}\end{gathered}`} />
        <Eq num="S. 176" label="Quasi-TEM-Modus" tex={String.raw`f_{c,\mathrm{QTEM}} = \frac{c}{(2w + 0{,}8h)\sqrt{\varepsilon_r}}`} />
        <VizCard
          title="Wie dick darf das Substrat sein?"
          eqs={["9.1", "S. 176"]}
          observe={[
            "Beide Grenzen sind im doppelt-logarithmischen Diagramm Geraden der Steigung −1: halbe Substratdicke, doppelte Grenzfrequenz.",
            "Die Übungsleitung (1,6 mm FR4 bei 1,68 GHz) liegt eine Größenordnung unter den Grenzen – bei 30 GHz müsste das Substrat deutlich dünner sein.",
            "Mache den Streifen breit (w/h groß): dann begrenzt fc,QTEM, bei schmalen Streifen die Oberflächenwelle fc,TEM.",
          ]}
          caption="„In diese Bereiche darf man erfahrungsgemäß nicht gehen – oder: sehr gute Modelle, meist Firmengeheimnis“ (handschriftlich S. 176)."
        >
          <CutoffViz />
        </VizCard>
      </Section>

      {/* ------------------------------------------------------------ 9.6 */}
      <Section id="9.6" title="Verluste">
        <LossEquations />
        <VizCard
          title="Leiterdämpfung ∝ √f, dielektrische Dämpfung ∝ f"
          eqs={["9.2", "S. 176", "S. 179"]}
          observe={[
            "Bei 1,68 GHz liefert die Figur die Werte der Übung: αL = 0,0674 1/m, αD ≈ 0,51 1/m und nach 2 · 30 cm P ≈ 0,5 P₀ (−3 dB).",
            "Mit FR4 (tan δ = 0,0175) dominieren die dielektrischen Verluste schon ab wenigen 10 MHz. Verkleinere tan δ: der Schnittpunkt αL = αD wandert zu höheren Frequenzen (∝ 1/tan²δ).",
            "Halbiere h bei gleichem ZW: αL verdoppelt sich, αD bleibt gleich.",
            "Stelle eine Rauhtiefe Δ ein: sobald d₁ in die Größenordnung von Δ kommt, steigt α′L über αL – höchstens um den Faktor 2.",
          ]}
          caption="Leitung aus Übung 14: εr = 4,325, εeff = 3,33, w/h = 2, σ = 5,7·10⁷ S/m, ZW = 50 Ω, f = 1,68 GHz markiert. Dispersion vernachlässigt."
        >
          <LossViz />
        </VizCard>
        <Questions
          items={[
            {
              q: "Wie hängen die dielektrischen Verluste in der Mikrostreifenleitung von der Frequenz ab? αD ∝ ωᵃ, a = ? Ist das gut oder schlecht? Warum?",
              a: (
                <p>
                  Proportional zur Frequenz, <M>a = 1</M>: <M>{String.raw`\alpha_D = \frac{\pi}{\lambda}\tan\delta`}</M> und{" "}
                  <M>{String.raw`1/\lambda \sim \omega`}</M>. Schlecht – die Verluste steigen direkt proportional an.
                </p>
              ),
            },
            {
              q: "Wie hängen bei der Mikrostreifenleitung die Verluste von der Frequenz ab?",
              a: (
                <p>
                  Ohmsche Verluste <M>{String.raw`\propto\sqrt{\omega}`}</M>, dielektrische Verluste <M>{String.raw`\propto\omega`}</M>,
                  Abstrahlungsverluste hauptsächlich geometrieabhängig.
                </p>
              ),
            },
          ]}
        />
      </Section>

      {/* ------------------------------------------------------------ 9.7 */}
      <Section id="9.7" title="Die symmetrische Streifenleitung">
        <Prose>
          <p>
            Zwei gleiche Streifen der Breite <M>w</M> liegen sich im Abstand <M>2h</M> gegenüber und führen entgegengesetzt
            gleiche Ströme (S. 181). In der Mitte liegt eine Symmetrieebene: jede Hälfte sieht aus wie eine Leitung der Höhe{" "}
            <M>h</M> über einer gemeinsamen Mittelebene, mit <M>{String.raw`I = I'`}</M> und <M>{String.raw`U = U'`}</M>.
          </p>
        </Prose>
        <SymmetricLine />
      </Section>
    </ChapterShell>
  );
}
