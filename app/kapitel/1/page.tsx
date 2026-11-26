import type { Metadata } from "next";
import { ChapterShell, Note, Prose, Questions, Section, VizCard } from "@/components/course/Course";
import { Eq, M } from "@/components/math/Tex";
import { chapter } from "@/lib/chapters";
import { IsotropicSphere } from "@/components/chapters/k1/IsotropicSphere";
import { AttenuationComparison } from "@/components/chapters/k1/AttenuationComparison";
import { DistanceDoubling } from "@/components/chapters/k1/DistanceDoubling";
import { KopfrechenTrainer } from "@/components/chapters/k1/KopfrechenTrainer";
import { LevelConverter } from "@/components/chapters/k1/LevelConverter";

export const metadata: Metadata = { title: `Kapitel 1 · ${chapter(1).title}` };

const toc = [
  { id: "1.3", title: "Wellen auf Leitungen" },
  { id: "1.4", title: "Freiraumausbreitung" },
  { id: "Vgl.", title: "Vergleich Leitungen – Freiraum" },
  { id: "dB", title: "Dezibel und Kopfrechnen" },
  { id: "Np", title: "Neper" },
];

const intro = (
  <>
    <p>
      <strong>Warum Pflicht für alle Elektrotechniker?</strong> Ziel der Vorlesung ist eine anschauliche Vorstellung
      von der Ausbreitung elektromagnetischer Wellen – auf Leitungen und im freien Raum –, damit man eine geeignete
      Leitung bzw. eine geeignete Antenne auswählen kann und die Probleme und natürlichen Grenzen beider
      Übertragungsarten kennt (Folie 7). Wie dicht das Funkspektrum heute belegt ist, zeigen die Spektrumsgrafiken auf
      Folie 3–4.
    </p>
    <p>
      Grundlagen: komplexe Wechselstromrechnung (harmonische Vorgänge, eine einzige Frequenz), partielle
      Differentialgleichungen mit ihren Lösungsansätzen und Elektrodynamik. Dieses Kapitel braucht davon noch nichts –
      hier geht es um die wichtigste Rechentechnik der Nachrichtentechnik, das Rechnen mit <strong>Pegeln</strong> in
      Dezibel, und um einen ersten quantitativen Vergleich von Leitung und Freiraum.
    </p>
  </>
);

export default function Page() {
  return (
    <ChapterShell n={1} toc={toc} intro={intro}>
      <Section id="1.3" title="Wellen auf Leitungen">
        <Prose>
          <p>
            Leitungen führen die Welle entlang einer Struktur. Ihre <strong>Grenzen</strong> (Folie 8): die Signale
            werden verzerrt (<em>Dispersionsbegrenzung</em>), sie verschwinden mit wachsender Länge im Rauschen
            (<em>Dämpfungsbegrenzung</em>), und die übertragbare Leistung ist begrenzt (Funk, Industrieanwendungen).
          </p>
          <p>
            Beschrieben wird eine Leitung durch ihre <strong>Kenngrößen</strong>: die Gestalt der Felder (= Moden), die
            Ausbreitungskonstanten (Wellenlänge, Ausbreitungsgeschwindigkeit) und den Widerstand des Wellentyps – das
            Verhältnis von <M>{String.raw`|\vec E|`}</M> zu <M>{String.raw`|\vec H|`}</M> an bestimmten, definierten
            Stellen. Diese Größen werden in den späteren Kapiteln für konkrete Leitungen berechnet.
          </p>
        </Prose>
        <Note kind="merke">
          Die Dämpfung einer Leitung, in Dezibel gemessen, wächst <strong>linear</strong> mit ihrer Länge: doppelte
          Länge bedeutet doppelte Dämpfung in dB (Fragenkatalog, Frage 2). Genau das begrenzt die Reichweite – siehe den
          Vergleich unten.
        </Note>
      </Section>

      <Section id="1.4" title="Freiraumausbreitung">
        <Prose>
          <p>
            Im freien Raum wird die Welle von einer Antenne abgestrahlt (Beispiele auf Folie 5–6: die Antenne im Bügel
            eines Ohrhörers, eine Radarantenne). Die Themen (Folie 9): wie elektromagnetische Strahlung zustande kommt
            und wie man sie berechnet (inhomogene Wellengleichung – Helmholtz; die Störung ist <M>{String.raw`S_e`}</M>{" "}
            in der Antenne), Bauformen und Eigenschaften von Antennen (Richtcharakteristik, Gewinn) sowie die
            Beschreibung und Berechnung von Übertragungsstrecken: Rundfunk, Richtfunk, RADAR.
          </p>
        </Prose>
      </Section>

      <Section id="Vgl." title="Vergleich Leitungen – Freiraumausbreitung">
        <Prose>
          <p>
            Es gibt Situationen, in denen keine Übertragung über Leitungen möglich ist (Folie 10): Kommunikation mit
            Schiffen, Flugzeugen und Satelliten, Mobilfunk (bewegliche Teilnehmer), Verbindungen in entlegene Gebiete
            und die Verbindung zu vielen Teilnehmern gleichzeitig (Rundfunk). Wie schneidet der Freiraum aber bei der{" "}
            <strong>Dämpfung</strong> ab? Dafür wird das Verhältnis von Ausgangs- zu Eingangsleistung logarithmisch
            angegeben:
          </p>
        </Prose>
        <Eq
          label="Folie 10 · Verhältnis in dB"
          boxed
          tex={String.raw`a\,[\mathrm{dB}] = 10\log\frac{P_\mathrm{aus}}{P_\mathrm{ein}},\qquad \text{Dämpfung: } -a \;(\text{positiv})`}
        />
        <Prose>
          <p>
            Für die <strong>Glasfaser</strong> gilt <M>{String.raw`\alpha = 0{,}2\,\mathrm{dB/km}`}</M>, die Dämpfung
            über die Strecke <M>r</M> ist also <M>{String.raw`\alpha r`}</M>. Für den <strong>Freiraum</strong> nimmt
            die Folie als Antenne einen <em>Isotropstrahler</em>: Er verteilt seine Leistung gleichmäßig auf die
            Kugelfläche <M>{String.raw`4\pi r^2`}</M>. Eine Empfangsfläche von <M>{String.raw`1\,\mathrm{m^2}`}</M>{" "}
            fängt davon nur den Anteil <M>{String.raw`1\,\mathrm{m^2}/4\pi r^2`}</M> auf.
          </p>
        </Prose>
        <Eq
          label="Folie 10 · Glasfaser- und Freiraumdämpfung"
          tex={String.raw`\text{Glasfaser: } \alpha r,\quad \alpha = 0{,}2\,\mathrm{dB/km} \qquad\qquad \text{Freiraum: } -10\log\frac{1\,\mathrm{m^2}}{4\pi r^2}`}
        />

        <VizCard
          title="Isotropstrahler: Leistung verteilt auf die Kugelfläche 4πr²"
          eqs={["Folie 10"]}
          observe={[
            "Spiele die Animation ab: Bei doppeltem Radius vervierfacht sich die Kugelfläche – auf der festen 1-m²-Fläche landen nur noch ein Viertel der Punkte.",
            "Jeder Punkt steht für denselben Leistungsanteil (isotrop = in alle Richtungen gleich). Ziehen dreht die Kugel.",
            "Wähle 1 km: 71 dB wie in der Tabelle. Die Zerlegung zeigt, woher die Zahl kommt: 11 dB für 4π und 60 dB für r² = 10⁶ m².",
          ]}
        >
          <IsotropicSphere />
        </VizCard>
        <Note kind="hinweis">
          Für den Isotropstrahler hört man im Labor oft „omnidirektionale Antenne“ – laut Folie 10 Laborjargon.
        </Note>

        <Prose>
          <p>
            Die Tabelle auf Folie 10 und das Diagramm auf Folie 21 vergleichen beide Ausdrücke über viele Größenordnungen
            der Entfernung. Auf der logarithmischen Entfernungsachse wird die Freiraumkurve zur Geraden, während die
            Glasfaserkurve, die linear in <M>r</M> wächst, ab einigen hundert Kilometern steil abstürzt.
          </p>
        </Prose>
        <VizCard
          title="Relative Signalleistung über der Entfernung: Glasfaser vs. Freiraum"
          eqs={["Folie 10", "Folie 21"]}
          observe={[
            "Bis zur Schnittentfernung r× dämpft die Glasfaser weniger; darüber gewinnt der Freiraum – bei 10 000 km sind es 2000 dB gegen 151 dB.",
            "Freiraum: pro Faktor 10 in der Entfernung 20 dB mehr Dämpfung (eine Gerade auf der log-Achse). Glasfaser: pro Faktor 10 der zehnfache dB-Wert.",
            "Schalte den Bezug um: Folie 21 setzt die Freiraumkurve bei r = 1 m auf 0 dB. Das verschiebt sie um 10 log(4π) ≈ 11 dB, die Steigung bleibt gleich.",
          ]}
        >
          <AttenuationComparison />
        </VizCard>

        <Prose>
          <p>
            Der Fragenkatalog fasst den Unterschied als Proportionalität zusammen: Auf der Leitung fällt die
            Empfangsleistung exponentiell mit der Entfernung, im Freiraum nur mit <M>{String.raw`1/r^2`}</M>.
          </p>
        </Prose>
        <Eq
          label="Fragenkatalog, Frage 1"
          tex={String.raw`\text{Leitung: } \frac{P_e}{P_s} \propto \e^{-\alpha r} \qquad\qquad \text{Freiraum: } \frac{P_e}{P_s} \propto \frac{1}{r^2}`}
        />
        <VizCard
          title="Entfernung verdoppeln: +6 dB im Freiraum, doppelte dB auf der Leitung"
          eqs={["Folie 10", "FK 1", "FK 2"]}
          observe={[
            "Jede Verdopplung kostet im Freiraum denselben Zuwachs von 10 log 4 ≈ 6 dB – die orangen Balken wachsen wie eine Treppe.",
            "Bei der Glasfaser verdoppelt sich der dB-Wert bei jedem Schritt: anfangs winzig, dann explosionsartig.",
            "Mit r₀ = 10 km überholt die Glasfaser den Freiraum zwischen 320 km und 640 km – passend zu r× aus dem Diagramm oben.",
          ]}
        >
          <DistanceDoubling />
        </VizCard>
        <Note kind="pruefung">
          Typische Theoriefrage: „Für die Freiraumausbreitung nimmt der Verlust mit Verdopplung der Entfernung nur um
          6 dB zu, wohingegen sich bei Leitungen der in dB gemessene Dämpfungswert verdoppelt.“ Eine 100 km lange
          Glasfaser mit 0,2 dB/km hat 20 dB Dämpfung (Folie 10).
        </Note>
        <Questions
          items={[
            {
              q: "Welcher grundsätzliche Zusammenhang (Proportionalität) besteht zwischen Empfangsleistung und Sendeleistung als Funktion der Distanz bei leitungsgeführter Strahlung und bei Freiraumausbreitung?",
              a: (
                <p>
                  Leitung: <M>{String.raw`P_e/P_s \propto \e^{-\alpha r}`}</M>, Freiraum:{" "}
                  <M>{String.raw`P_e/P_s \propto 1/r^2`}</M>. Bei Verdopplung der Entfernung steigt der Verlust im
                  Freiraum nur um 6 dB, auf der Leitung verdoppelt sich der dB-Wert.
                </p>
              ),
            },
            {
              q: "Wie hängt die in Dezibel ausgedrückte Dämpfung eines Wellenleiters mit seiner Länge zusammen? Welche Dämpfung hat ein unter optimalen Bedingungen eingesetztes 100 km langes Stück Glasfaserleitung?",
              a: <p>Doppelte Länge bedeutet doppelte Dämpfung in dB. Mit 0,2 dB/km: 0,2 dB/km · 100 km = 20 dB.</p>,
            },
            {
              q: "Nennen Sie je zwei Vor- und Nachteile von Freiraumausbreitung im Vergleich zur Übertragung über Leitungen!",
              a: (
                <p>
                  Vorteile: Kommunikation in entlegenen Gebieten, mit bewegten Teilnehmern (Mobilfunk), mit Schiffen,
                  Flugzeugen, Satelliten; viele Teilnehmer gleichzeitig; geringere Dämpfung bei großen Entfernungen;
                  keine Leitungen und Trassen. Nachteile: geringe Abhörsicherheit, große Dämpfung bei kleinen und
                  mittleren Entfernungen, größere Störanfälligkeit, nur geringe Leistungen übertragbar.
                </p>
              ),
            },
            { q: "Nennen Sie drei wesentliche Vorteile der drahtlosen Übertragung!", a: <p>Siehe Frage 3.</p> },
          ]}
        />
      </Section>

      <Section id="dB" title="Dezibel – eine Kopfrechenübung">
        <Prose>
          <p>
            Der dekadische Logarithmus eines Leistungsverhältnisses heißt <strong>Pegel</strong> (engl. „level“). Seine
            Pseudo-Einheit ist das Bel; gebräuchlich ist das Zehnfache, das Dezibel (Folie 11):
          </p>
        </Prose>
        <Eq
          label="Folie 11 · Bel und Dezibel"
          boxed
          tex={String.raw`\log_{10}\!\left(\frac{P}{P_\mathrm{ref}}\right)\ \mathrm{B} \qquad\qquad 10\log_{10}\!\left(\frac{P}{P_\mathrm{ref}}\right)\ \mathrm{dB}`}
        />
        <Eq
          label="Folie 11 · die zwei Ankerwerte"
          tex={String.raw`10\log_{10}(2) = 3{,}0103\ldots \approx 3{,}0\ \text{(sehr gute Approx.)} \qquad 10\log_{10}(10) = 10{,}0\ \text{(exakt)}`}
        />
        <Prose>
          <p>
            Wegen der Rechenregel des Logarithmus gilt: <strong>Wenn man Dezibel addiert, multiplizieren sich die
            zugehörigen Leistungsverhältnisse</strong> (Folie 12) – 3 dB + 10 dB = 13 dB entspricht 2 · 10 = 20, und
            10 dB − 3 dB = 7 dB entspricht 10 / 2 = 5. Mit nur diesen beiden Ankerwerten lässt sich die ganze Tabelle
            von 0 bis 10 dB im Kopf aufbauen (Folien 13–19). Im Trainer liegen dB-Skala und Verhältnis-Skala exakt
            übereinander, denn die eine ist der Logarithmus der anderen.
          </p>
        </Prose>
        <VizCard
          title="Kopfrechen-Trainer: Pegel aus ±3-dB- und ±10-dB-Schritten"
          eqs={["Folie 11", "Folie 12", "Folien 13–19"]}
          observe={[
            "Ziel 7 dB: +10 dB, dann −3 dB – das Verhältnis wird 10 / 2 = 5. Jeder Sprung nach rechts multipliziert, jeder nach links dividiert.",
            "Klicke die Tabellenzeilen an: Die Wege der Folie (z. B. 1 dB = 4 dB − 3 dB → 5/4) werden als Sprungfolge gezeigt.",
            "Der kleine Fehler stammt nur aus 3 dB statt 3,0103 dB: Jeder 3-dB-Schritt trägt 0,0103 dB bei. Vergleiche bei 2 dB die Wege 16/10 und 25/16.",
          ]}
        >
          <KopfrechenTrainer />
        </VizCard>
        <Note kind="merke">
          Die Freiraumdämpfung bei 1 km aus Folie 10 im Kopf: <M>{String.raw`4\pi \approx 12{,}5 = 10 \cdot 1{,}25`}</M>{" "}
          ergibt 10 dB + 1 dB = 11 dB, und <M>{String.raw`r^2 = 10^6\,\mathrm{m^2}`}</M> ergibt 60 dB – zusammen 71 dB.
        </Note>
      </Section>

      <Section id="Np" title="Neper">
        <Prose>
          <p>
            Statt des dekadischen kann man auch den natürlichen Logarithmus des Leistungsverhältnisses nehmen; die
            Pseudo-Einheit heißt dann Neper (Folie 20). Pegel in Neper und Pegel in Dezibel sind zueinander direkt
            proportional – den Faktor liefern die beiden Definitionen selbst, denn{" "}
            <M>{String.raw`\log_{10} x = \ln x/\ln 10`}</M>.
          </p>
        </Prose>
        <Eq label="Folie 20 · Neper" boxed tex={String.raw`\ln\!\left(\frac{P}{P_\mathrm{ref}}\right)\ \mathrm{Np}`} />
        <Eq
          label="aus Folie 11 und Folie 20"
          tex={String.raw`L_\mathrm{dB} = 10\log_{10}\frac{P}{P_\mathrm{ref}} = \frac{10}{\ln 10}\,\ln\frac{P}{P_\mathrm{ref}} = \frac{10}{\ln 10}\,L_\mathrm{Np} \approx 4{,}343\cdot L_\mathrm{Np}`}
        />
        <VizCard
          title="Pegel-Rechenschieber: Verhältnis ↔ dB ↔ Bel ↔ Neper"
          eqs={["Folie 11", "Folie 20"]}
          observe={[
            "Ziehe den Läufer: Die dB-, Bel- und Neper-Skala sind alle linear, nur verschieden gestreckt – das ist „direkt proportional“.",
            "Der Quotient dB-Pegel / Np-Pegel bleibt für jedes Verhältnis 4,343 = 10/ln 10.",
            "Voreinstellung e: genau 1 Np ≙ 4,343 dB. Voreinstellung 10: 10 dB = 1 B ≙ 2,303 Np.",
          ]}
        >
          <LevelConverter />
        </VizCard>
        <Note kind="hinweis">
          Die Folie definiert das Neper über das <em>Leistungs</em>verhältnis. In der Übung wird eine Dämpfung z. B. als
          „α = 0,049 Np/m oder 0,42 dB/m“ angegeben; dort bezieht sich die Neper-Angabe auf die Feldamplitude, und der
          Umrechnungsfaktor ist ein anderer. Achte bei Np-Angaben immer darauf, worauf sie sich beziehen.
        </Note>
        <Note kind="hinweis" title="Historisches">
          Die letzten Folien des Kapitels zeigen H. Hertz, „Die Kräfte electrischer Schwingungen, behandelt nach der
          Maxwell’schen Theorie“ (Annalen der Physik und Chemie, 1889), und wie sich die Schreibweise der Maxwellschen
          Gleichungen von Maxwell (1873) über Heaviside bis zur heutigen Form gewandelt hat.
        </Note>
      </Section>
    </ChapterShell>
  );
}
