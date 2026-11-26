import type { Metadata } from "next";
import { ChapterShell, Note, Prose, Questions, Section, Sub, VizCard } from "@/components/course/Course";
import { Eq, M } from "@/components/math/Tex";
import { chapter } from "@/lib/chapters";
import { DAlembert } from "@/components/chapters/k3/DAlembert";
import { HewScene } from "@/components/chapters/k3/HewScene";
import { EnergyPoynting } from "@/components/chapters/k3/EnergyPoynting";
import { Periodicity } from "@/components/chapters/k3/Periodicity";
import { PolarizationExplorer } from "@/components/chapters/k3/PolarizationExplorer";
import { ParallelPlate } from "@/components/chapters/k3/ParallelPlate";
import { LossFactor } from "@/components/chapters/k3/LossFactor";
import { DampedWave } from "@/components/chapters/k3/DampedWave";
import { Sec31Text, Sec32Text, Sec33Text, Sec34Text, Sec341Text, SpecialCases } from "@/components/chapters/k3/text";

export const metadata: Metadata = { title: `Kapitel 3 · ${chapter(3).title}` };

const toc = [
  { id: "3.1", title: "Die HEW im idealen Dielektrikum" },
  { id: "3.1.1", title: "Orthogonale Felder, rücklaufende Wellen" },
  { id: "3.1.3", title: "Energiedichte, Poyntingscher Vektor" },
  { id: "3.1.4", title: "Wellenzahl und Wellenlänge" },
  { id: "3.2", title: "Polarisation" },
  { id: "3.3", title: "TEM-Welle auf der Parallelplattenleitung" },
  { id: "3.4", title: "Die HEW in verlustbehafteten Medien" },
  { id: "3.4.1", title: "Abgeleitete Größen, Eindringtiefe" },
];

const intro = (
  <p>
    Die homogene ebene Welle (HEW) ist „eine mathematische Fiktion, aber ein guter Startpunkt“ (S. 21): Felder, die
    sich nur in einer Richtung <M>{String.raw`z`}</M> und mit der Zeit ändern. Näherungsweise beschreibt sie jede Welle
    in großer Entfernung von den Quellen oder wenn die Abmessungen sehr groß gegen die Wellenlänge sind (z. B. Optik).
    Fast alle Begriffe der späteren Kapitel – Wellenwiderstand, Wellenzahl, Polarisation, Eindringtiefe – werden hier
    an diesem einfachsten Modus eingeführt.
  </p>
);

export default function Page() {
  return (
    <ChapterShell n={3} toc={toc} intro={intro}>
      <Section id="3.1" title="Die HEW im idealen Dielektrikum">
        <Sec31Text />
        <VizCard
          title="d’Alembert-Lösung: zwei beliebige Pulse"
          eqs={["3.9", "3.10", "3.11"]}
          observe={[
            "Beide Pulse behalten ihre Form exakt bei – auch der unsymmetrische. Er wird beim Rücklauf nicht gespiegelt: f₂(z + vt) ist dieselbe Kurve, nur nach links verschoben.",
            "Wo sich die Pulse treffen, addieren sich die Momentanwerte einfach (lineare Gleichung) – danach laufen beide unverändert weiter.",
            "Erhöhe εr: beide Pulse werden langsamer, v = c₀/√εr. Mit negativem c₁ oder c₂ kehrt sich das Vorzeichen eines Pulses um.",
          ]}
        >
          <DAlembert />
        </VizCard>

        <Sub id="3.1.1" title="Orthogonale Felder und rücklaufende Wellen (3.1.1, 3.1.2)">
          <Prose>
            <p>
              Aus <M>{String.raw`e_x^+`}</M> erhält man <M>{String.raw`h_y^+`}</M> durch Einsetzen in die
              Komponentengleichung (Zeitintegration, S. 23). Elektrische und magnetische Feldstärke sind über den
              Wellenwiderstand <M>{String.raw`\eta`}</M> verknüpft und orthogonal:
            </p>
          </Prose>
          <Eq tex={String.raw`h_y^+(z,t) = \sqrt{\frac{\varepsilon}{\mu}}\,c_1 f_1(z-vt) = \frac{1}{\eta}\,e_x^+(z,t)`} label="S. 23" />
          <Eq
            boxed
            label="Feldwellenwiderstand der HEW bzw. Wellenwiderstand des Mediums (S. 23)"
            tex={String.raw`\eta = \sqrt{\frac{\mu}{\varepsilon}}, \qquad \eta_0 = \sqrt{\frac{\mu_0}{\varepsilon_0}} \approx 120\pi\,\Omega \approx 377\,\Omega`}
          />
          <Eq num="3.12" tex={String.raw`\begin{gathered} h_x^+ = -\frac{e_y^+}{\eta}, \qquad \frac{e_x^+}{h_y^+} = -\frac{e_y^+}{h_x^+} = \eta \\ \vec E \perp \vec H \perp \vec i_z \end{gathered}`} />
          <Prose>
            <p>
              Das Minuszeichen in (3.12) sorgt dafür, dass <M>{String.raw`\vec E\times\vec H`}</M> immer in
              z-Richtung zeigt. Für die <strong>rücklaufende</strong> Welle kehrt sich das Vorzeichen des Verhältnisses
              um (S. 24, „Vorzeichen!“):
            </p>
          </Prose>
          <Eq label="Rücklaufende Wellen (S. 24)" tex={String.raw`\frac{e_x^-}{h_y^-} = -\frac{e_y^-}{h_x^-} = -\eta`} />
          <Note kind="merke">
            Eine HEW besteht aus <strong>genau einer</strong> E-Komponente (<M>{String.raw`e_x`}</M> oder{" "}
            <M>{String.raw`e_y`}</M>) und <strong>genau einer</strong> H-Komponente (<M>{String.raw`h_y`}</M> oder{" "}
            <M>{String.raw`h_x`}</M>). Sie ist beschrieben durch Richtung, Amplitude und Frequenz (wenn Sinuswelle). Für
            vor- und rücklaufende Welle gibt es je zwei orthogonale, unabhängige Lösungen („Moden“); die Wahl des
            Koordinatensystems ist willkürlich (S. 24).
          </Note>
          <VizCard
            title="HEW in 3D: E ⊥ H ⊥ Ausbreitungsrichtung"
            eqs={["3.11", "3.12", "3.13", "S. 23–24"]}
            observe={[
              "Schalte auf „rücklaufend“: E bleibt gleich, H kehrt sein Vorzeichen um – und mit ihm der Poyntingvektor P.",
              "Im Modus (eᵧ, hₓ) zeigt H bei vorlaufender Welle in −x-Richtung, wenn E in +y zeigt: das Minus in (3.12).",
              "εr vergrößert η⁻¹: dasselbe E erzeugt ein stärkeres H, und die Welle wird kürzer (λ = v/f). µr wirkt auf λ gleich, auf η umgekehrt.",
            ]}
            caption={<>Dargestellt ist η₀·h, damit E und H im Vakuum gleich lang erscheinen (f = 1 GHz).</>}
          >
            <HewScene />
          </VizCard>
        </Sub>

        <Sub id="3.1.3" title="Die Energiedichte der HEW, Poyntingscher Vektor">
          <Prose>
            <p>
              Mit den Momentanwerten (noch für allgemeine <M>{String.raw`f_1, f_2`}</M>) und{" "}
              <M>{String.raw`h_y = e_x/\eta,\ h_x = -e_y/\eta`}</M> folgt sofort, dass elektrische und magnetische
              Energiedichte in jedem Augenblick gleich groß sind. Der Poyntingsche Vektor{" "}
              <M>{String.raw`\vec P = \vec E\times\vec H`}</M> hat nur eine z-Komponente (S. 25):
            </p>
          </Prose>
          <Eq
            label="S. 25"
            tex={String.raw`\begin{aligned} w_e(t) &= \frac{\varepsilon}{2}\left(e_x^2+e_y^2\right) \\ w_m(t) &= \frac{\mu}{2}\left(h_x^2+h_y^2\right) = \frac{\mu}{2}\frac{1}{\eta^2}\left(e_x^2+e_y^2\right) = w_e(t) \\ p_x^+ &\equiv 0,\quad p_y^+ \equiv 0 \\ p_z^+ &= e_x^+h_y^+ - e_y^+h_x^+ = \frac{1}{\eta}\left({e_x^+}^2+{e_y^+}^2\right) \\ \overline{\vec P(t)} &= \overline{\vec E\times\vec H} = \frac{1}{2\eta}\left(E_{x0}^2+E_{y0}^2\right)\vec i_z \end{aligned}`}
          />
          <VizCard
            title="Energiedichten und Leistungsflussdichte"
            eqs={["S. 25"]}
            observe={[
              "wₑ (blau) und wₘ (orange gestrichelt) liegen zu jedem Zeitpunkt exakt übereinander – auch beim beliebigen Puls.",
              "Ändere εr und µr unabhängig: die Kurven bleiben deckungsgleich, weil η = √(µ/ε) genau die passende Skalierung von h liefert.",
              "p_z ist nie negativ: die HEW transportiert Leistung nur in Ausbreitungsrichtung. Bei der Sinuswelle pendelt p_z zwischen 0 und E₀²/η um den Mittelwert E₀²/(2η).",
            ]}
          >
            <EnergyPoynting />
          </VizCard>
          <Note kind="merke">
            Für alle Zeitpunkte gilt <M>{String.raw`w_e(t) = w_m(t)`}</M>. Leistungstransport nur in
            Ausbreitungsrichtung (z-Richtung).
          </Note>
        </Sub>

        <Sub id="3.1.4" title="Wellenzahl und Wellenlänge">
          <Prose>
            <p>
              Für die Sinuswelle (Beispiel <M>{String.raw`E_y = 0,\ E_x = E_0\,\e^{-\j kz}`}</M>, Nullphase 0) wird
              aus (3.10) mit <M>{String.raw`\cos(k(vt-z)) = \cos(k(z-vt))`}</M> die vorlaufende Welle (3.13). Sie ist
              periodisch im Ort (<M>{String.raw`k\lambda = 2\pi`}</M>, räumliche Periodizität) und in der Zeit (
              <M>{String.raw`\omega t = 2\pi`}</M>, zeitliche Periodizität).
            </p>
          </Prose>
          <Eq num="3.13" tex={String.raw`\begin{aligned} e_x(z,t) &= \Re\{E_x(z)\,\e^{\j\omega t}\} \\ &= E_0\cos\big(k(vt-z)\big) = E_0\cos(\omega t - kz) \end{aligned}`} />
          <Eq num="3.14" boxed tex={String.raw`\begin{gathered} k = \frac{\omega}{v} = \omega\sqrt{\mu\varepsilon} \\ \lambda = \frac{2\pi}{k} = \frac{2\pi}{\omega\sqrt{\varepsilon\mu}} = \frac{v}{f} \end{gathered}`} />
          <Prose>
            <p>
              Die handschriftliche Folie S. 26 fragt: „Wie symbolisieren wir die Stärke von Feldern?“ – entweder durch
              die <em>Dichte</em> der Vektoren oder durch ihre <em>Länge</em>. Beide Bilder zeigen dieselbe
              Momentaufnahme; darunter dieselbe Welle als Kurve über <M>{String.raw`z`}</M> und als Zeitverlauf an
              einem festen Ort.
            </p>
          </Prose>
          <VizCard
            title="Räumliche und zeitliche Periodizität"
            eqs={["3.13", "3.14", "S. 26"]}
            observe={[
              "Klicke oder ziehe im mittleren Plot, um den Beobachtungsort z₀ zu verschieben: der Punkt im unteren Plot zeigt dasselbe eₓ, nur über der Zeit.",
              "εr ändert λ, aber nicht T: die Wellenzahl hängt vom Medium ab, die Frequenz nicht (Fragenkatalog, Frage 15).",
              "f = 1 GHz und εr = 1 ergibt λ ≈ 0,30 m (Frage 16).",
              "In der Dichte-Darstellung wandern die Spalten mit der Welle; dicht gepackte Spalten = große Feldstärke.",
            ]}
          >
            <Periodicity />
          </VizCard>
        </Sub>
      </Section>

      <Section id="3.2" title="Polarisation">
        <Sec32Text />
        <VizCard
          title="Polarisations-Explorer: Ellipse am festen Ort, Schraube im Raum"
          eqs={["S. 28", "S. 30", "S. 31"]}
          observe={[
            "Rechtszirkular (ψ = −90°): links dreht sich e(t) im Uhrzeigersinn – rechts bilden die Vektorspitzen eine Linksschraube (Abb. 3.6).",
            "Pausiere die Animation („wir frieren die Zeit ein“) und drehe die 3D-Ansicht; „Blick entlang +z“ zeigt dieselbe Ellipse wie links.",
            "Verändere E₂ bei ψ = −90°: die Ellipse bleibt achsenparallel (θ = 0), a/b = E₁/E₂. Bei ψ = 0 oder ±180° entsteht eine Gerade: a/b → ∞.",
            "Das Vorzeichen von ψ entscheidet den Drehsinn, |ψ| und E₁/E₂ die Form und den Neigungswinkel.",
          ]}
        >
          <PolarizationExplorer />
        </VizCard>
        <Sub id="3.2.2" title="Depolarisationserscheinungen">
          <Prose>
            <p>
              Die Polarisation einer Welle kann sich auf dem Ausbreitungsweg ändern (S. 32): durch (1) Reflexion, (2)
              induzierte Ströme in Leitern, (3) im Erdboden induzierte Ströme, (4) polarisationsabhängige Dämpfung
              (Wald, Regen), (5) Beugung und (6) die Ionosphäre. Die unerwünschte orthogonale Komponente heißt im
              Laborjargon <em>Kreuzpolarisation</em>.
            </p>
          </Prose>
        </Sub>
      </Section>

      <Section id="3.3" title="Die TEM-Welle auf einer Parallelplattenleitung">
        <Sec33Text />
        <VizCard
          title="Querschnitt der Parallelplattenleitung"
          eqs={["3.15", "3.16", "S. 35"]}
          observe={[
            "Breitere Platten (w ↑) senken Z_PV, größerer Abstand (d ↑) erhöht ihn: Z_PV = η · d/w ist Medium mal Geometrie.",
            "Bei d = w ist Z_PV = η – in Luft also ≈ 377 Ω.",
            "Die beiden Leistungen nach Feldtheorie (3.15) und Leitungstheorie (3.16) stimmen immer überein – genau daraus folgt Z_PV.",
          ]}
        >
          <ParallelPlate />
        </VizCard>
      </Section>

      <Section id="3.4" title="Die HEW in verlustbehafteten Medien">
        <Sec34Text />
        <Sub id="3.4.1" title="Abgeleitete elektromagnetische Größen">
          <Sec341Text />
          <VizCard
            title="Vom Dielektrikum zum Leiter: η und jk_z über s"
            eqs={["3.19", "3.20", "3.21", "3.22", "S. 38"]}
            observe={[
              "Für s ≪ 1 ist η praktisch reell (= η_E) und β ≈ k_E; die Dämpfung α wächst linear mit s.",
              "Für s ≫ 1 stehen η und jk_z beide unter 45°: R = X und α = β – das Kennzeichen des Quasileiters.",
              "Die gestrichelten Näherungen von S. 38 versagen nur im Übergangsbereich um s ≈ 1.",
            ]}
          >
            <LossFactor />
          </VizCard>
          <SpecialCases />
          <VizCard
            title="Gedämpfte Welle und Eindringtiefe"
            eqs={["3.22", "3.33", "3.34", "S. 38", "Übung 6"]}
            observe={[
              "Übung 6 (20 MHz, εr = 15, σ = 1 mS/m): s ≈ 0,06, α ≈ 0,049 Np/m ≈ 0,42 dB/m, β ≈ 1,62 rad/m.",
              "Kupfer bei 5 GHz: d ≈ 0,9 µm; bei 100 MHz etwa 6,5 µm – „was schätzen Sie für Kupfer bei einigen GHz?“ (S. 38).",
              "Bei z = d ist die Hüllkurve auf E/e abgefallen (Fragenkatalog, Frage 22).",
              "Mit Wand: E_ges = 0 an der Wand, die Minima der Hüllkurve liegen etwa λ/2 auseinander; mit z₀ = 10 m ist |E_i(z₀)| ≈ 0,615 V/m.",
            ]}
          >
            <DampedWave />
          </VizCard>
        </Sub>
      </Section>

      <Questions
        items={[
          {
            q: "Wie lautet der allgemeine Lösungsansatz der eindimensionalen homogenen Wellengleichung? (Frage 17)",
            a: <M>{String.raw`e_x(z,t) = c_1 f_1(z-vt) + c_2 f_2(z+vt) = e_x^+(z,t) + e_x^-(z,t)`}</M>,
          },
          {
            q: "Was geben Wellenzahl und Kreisfrequenz an? (Frage 15)",
            a: (
              <>
                <M>{String.raw`k = \omega/v = \omega\sqrt{\mu\varepsilon}`}</M> beschreibt über{" "}
                <M>{String.raw`\lambda = 2\pi/k`}</M> die räumliche, <M>{String.raw`\omega`}</M> die zeitliche
                Periodizität. Die Wellenzahl hängt vom Medium ab, die Frequenz nicht.
              </>
            ),
          },
          {
            q: "Wie groß ist die Wellenlänge einer HEW mit f = 1 GHz im Vakuum? (Frage 16) – Und die Wellenzahl bei 500 kHz? (Frage 73)",
            a: (
              <>
                <M>{String.raw`\lambda = c_0/f = 0{,}2998\ \mathrm m`}</M>;{" "}
                <M>{String.raw`k = 2\pi f/c_0 \approx 0{,}0105\ \mathrm{m^{-1}}`}</M>.
              </>
            ),
          },
          {
            q: "Wie schreibt man die komplexe Dielektrizitätskonstante δ bei ohmschen Verlusten an? (Frage 23)",
            a: <M>{String.raw`\delta = \varepsilon - \j\frac{\sigma}{\omega} = \varepsilon(1-\j s), \quad s = \frac{1}{Q} = \tan\theta = \frac{\sigma}{\varepsilon\omega}`}</M>,
          },
          {
            q: "Wie ist die Eindringtiefe in einen Quasileiter definiert, und wie hängt sie von Frequenz und Leitfähigkeit ab? (Frage 22)",
            a: (
              <>
                <M>{String.raw`d = 1/\alpha \approx \sqrt{2/(\omega\mu\sigma)}`}</M> – jene Tiefe, bei der die
                Feldstärke auf den <M>{String.raw`\e^{-1}`}</M>-fachen Wert abgesunken ist; sie sinkt mit{" "}
                <M>{String.raw`1/\sqrt{f}`}</M> und <M>{String.raw`1/\sqrt{\sigma}`}</M>.
              </>
            ),
          },
          {
            q: "Geben Sie den Leitungswellenwiderstand der Parallelplattenleitung an und erklären Sie alle Größen. (Frage 26)",
            a: (
              <>
                <M>{String.raw`Z_{PV} = \eta\,\frac{d}{w}`}</M>, <M>{String.raw`\eta = \sqrt{\mu/\varepsilon}`}</M>{" "}
                Mediumswellenwiderstand [Ω], d Plattenabstand [m], w Plattenbreite [m].
              </>
            ),
          },
          {
            q: "Beschreiben Sie stichwortartig drei Depolarisationsmechanismen bei der Funkübertragung. (Frage 19)",
            a: "Reflexion (TE und TM verschieden), induzierte Ströme in Antennen/Leitern und im Boden (Sekundärstrahler), polarisationsabhängige Dämpfung (Wald, Regen), Beugung an Kanten, Drehung der Polarisation in der Ionosphäre.",
          },
        ]}
      />
    </ChapterShell>
  );
}
