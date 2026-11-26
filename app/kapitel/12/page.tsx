import type { Metadata } from "next";
import { ChapterShell, Note, Prose, Questions, Section, VizCard } from "@/components/course/Course";
import { Eq, M } from "@/components/math/Tex";
import { chapter } from "@/lib/chapters";
import { GainVsArea } from "@/components/chapters/k12/GainVsArea";
import { FreeSpaceLoss } from "@/components/chapters/k12/FreeSpaceLoss";
import { NoisePower } from "@/components/chapters/k12/NoisePower";
import { Pegelplan } from "@/components/chapters/k12/Pegelplan";
import { JwstDownlink } from "@/components/chapters/k12/JwstDownlink";
import { RadarRange } from "@/components/chapters/k12/RadarRange";

export const metadata: Metadata = { title: `Kapitel 12 · ${chapter(12).title}` };

const toc = [
  { id: "12.1", title: "Richtfunk" },
  { id: "12.2", title: "Streckendämpfung und Rauschen" },
  { id: "12.3", title: "Pegelplan (mit JWST-Beispiel)" },
  { id: "12.4", title: "Radar" },
];

export default function Page() {
  return (
    <ChapterShell
      n={12}
      toc={toc}
      intro={
        <p>
          Wie viel Sendeleistung braucht eine Funkstrecke, damit am Empfänger noch genug Signal über dem Rauschen
          ankommt? Dieses Kapitel beantwortet die Frage mit wenigen Gleichungen: Leistungsdichte einer Kugelwelle,
          wirksame Antennenfläche, Grundstreckendämpfung und thermisches Rauschen. Im <strong>Pegelplan</strong> wird
          daraus eine einfache Addition von dB-Werten – bis hin zum Downlink des James Webb Space Telescope. Zum Schluss
          zeigt die Radargleichung, warum ein Echo mit <M>{String.raw`1/d^4`}</M> statt <M>{String.raw`1/d^2`}</M> abnimmt.
        </p>
      }
    >
      {/* ------------------------------------------------------------ 12.1 */}
      <Section id="12.1" title="Richtfunk">
        <Prose>
          <p>
            Ein Sender mit Leistung <M>{String.raw`P_s`}</M> strahlt auf eine Kugel mit Radius <M>d</M> ab. Ein
            isotroper Strahler verteilt die Leistung gleichmäßig auf die Kugelfläche <M>{String.raw`4\pi d^2`}</M>; eine
            Antenne mit Gewinn <M>{String.raw`G_s`}</M> konzentriert sie in Empfängerrichtung. Der Empfänger „schneidet“
            aus der Wellenfront die Leistung heraus, die auf seine wirksame Fläche <M>{String.raw`A_e`}</M> fällt.
          </p>
        </Prose>
        <Eq num="12.1" tex={String.raw`T_{e,\mathrm{iso}} = \frac{P_s}{4\pi d^2}`} />
        <Eq num="12.2" tex={String.raw`T_e = \frac{P_s G_s}{4\pi d^2}`} />
        <Eq num="12.4" boxed label="Empfangsleistung" tex={String.raw`P_e = T_e A_e = \frac{P_s G_s}{4\pi d^2} A_e`} />
        <Prose>
          <p>
            Die wirksame Fläche wird meist aus dem Gewinn berechnet (Notiz auf S. 246). Setzt man (12.5) für die
            Empfangsantenne ein, erhält man (12.6); drückt man auch den Sendegewinn durch eine Fläche aus, folgt (12.7).
            Alle drei Formen sind dieselbe Physik – sie unterscheiden sich nur darin, <em>was</em> man bei einer
            Frequenzänderung festhält.
          </p>
        </Prose>
        <Eq num="12.5" tex={String.raw`A_e = \frac{\lambda^2}{4\pi}\, G_\mathrm{iso}`} />
        <Eq
          num="12.6"
          boxed
          tex={String.raw`P_e = \frac{P_s G_s}{4\pi d^2}\,\frac{\lambda^2}{4\pi}\, G_e = P_s \left(\frac{\lambda}{4\pi d}\right)^2 G_s G_e`}
        />
        <Eq num="12.7" boxed tex={String.raw`P_e = P_s \left(\frac{1}{\lambda d}\right)^2 A_s A_e`} />
        <VizCard
          title="Große Wellenlängen besser? Feste Gewinne oder feste Flächen"
          eqs={["12.4", "12.5", "12.6", "12.7"]}
          observe={[
            "Bei festen Gewinnen (12.6) fällt Pₑ/Pₛ mit 20 dB pro Dekade in f – das sieht aus, als wären große Wellenlängen besser.",
            "Bei festen Antennenflächen (12.7) steigt Pₑ/Pₛ mit 20 dB pro Dekade: Eine Antenne fester Größe hat bei hoher Frequenz mehr Gewinn (12.5).",
            "Sendegewinn und Empfangsfläche fest (12.4): frequenzunabhängig. Alle drei Kurven schneiden sich dort, wo G genau zur Fläche A passt.",
            "Verschiebe die Fläche A: Der Schnittpunkt wandert, die Steigungen bleiben.",
          ]}
          caption="Pₑ/Pₛ für d = 10 km. Beide Antennen haben jeweils denselben Gewinn bzw. dieselbe wirksame Fläche."
        >
          <GainVsArea />
        </VizCard>
        <Note kind="merke" title="„Große Wellenlängen besser? – Nein!“">
          <p>
            Diese handschriftliche Frage steht auf S. 246 neben (12.5). Die Antwort gibt (12.7): Bei vorgegebener
            Antennengröße wächst <M>{String.raw`P_e`}</M> mit <M>{String.raw`1/\lambda^2`}</M>. Der scheinbare Vorteil
            großer Wellenlängen in (12.6) kommt nur daher, dass dort die Gewinne festgehalten werden.
          </p>
        </Note>
      </Section>

      {/* ------------------------------------------------------------ 12.2 */}
      <Section id="12.2" title="Streckendämpfung und Rauschen">
        <Prose>
          <p>
            In dB wird aus dem Produkt (12.6) eine Summe. Die Streckendämpfung <M>L</M> ist das Verhältnis von Sende- zu
            Empfangsleistung; der rein geometrische Anteil ist die Grundstreckendämpfung{" "}
            <M>{String.raw`L_\mathrm{ISO}`}</M> zwischen zwei isotropen Antennen.
          </p>
        </Prose>
        <Eq num="12.8" tex={String.raw`L = 10\log\frac{P_s}{P_e}\ \ [\mathrm{dB}]`} />
        <Eq
          num="12.9"
          tex={String.raw`P_e\,[\mathrm{dBW}] = P_s\,[\mathrm{dBW}] + G_s\,[\mathrm{dB}] - L_\mathrm{ISO}\,[\mathrm{dB}] + G_e\,[\mathrm{dB}]`}
        />
        <Eq num="12.10" boxed label="Grundstreckendämpfung" tex={String.raw`L_\mathrm{ISO} = -20\log\left(\frac{\lambda}{4\pi d}\right)\ \ [\mathrm{dB}]`} />
        <VizCard
          title="Grundstreckendämpfung über der Entfernung"
          eqs={["12.10"]}
          observe={[
            "Doppelte Entfernung → L_ISO wächst nur um 6,02 dB (Readout). Zehnfache Entfernung → +20 dB.",
            "Die gestrichelte Kurve gilt für die zehnfache Frequenz: ebenfalls +20 dB, weil λ im Nenner von 4πd/λ steht.",
            "Preset „2,4 GHz · 5 km“ liefert die 114 dB aus dem Pegelplan-Beispiel, „JWST“ die 245,8 dB.",
          ]}
        >
          <FreeSpaceLoss />
        </VizCard>
        <Note kind="pruefung">
          <p>
            Fragenkatalog, Frage 1: Bei Freiraumausbreitung gilt <M>{String.raw`P_e/P_s \propto 1/r^2`}</M> – der
            Verlust nimmt mit Verdopplung der Entfernung nur um 6 dB zu, während sich bei Leitungen der Dämpfungswert in
            dB verdoppelt.
          </p>
        </Note>

        <Prose>
          <p>
            <strong>Rauschen.</strong> Ob ein Signal brauchbar ist, entscheidet nicht <M>{String.raw`P_e`}</M> allein,
            sondern der Abstand zur Rauschleistung. Thermisches Rauschen ist proportional zu Temperatur und Bandbreite.
            Die Rauschzahl <M>F</M> des Empfängers bezieht sich auf die Bezugstemperatur 290 K; alternativ wird eine
            äquivalente Rauschtemperatur <M>{String.raw`T_\text{ä}`}</M> angegeben (so beim JWST).
          </p>
        </Prose>
        <Eq num="12.12" tex={String.raw`P_n = k_B T B, \qquad k_B = 1{,}38065\cdot 10^{-23}\ \mathrm{J/K}`} />
        <Eq num="12.13" tex={String.raw`P_n = k_B\, 290\,\mathrm{K}\; B\, F`} />
        <Eq
          num="12.14"
          boxed
          tex={String.raw`\begin{aligned} P_n\,[\mathrm{dBm}] &= -174\,[\mathrm{dBm/Hz}] + B\,[\mathrm{dBHz}] + F\,[\mathrm{dB}] \\ P_n\,[\mathrm{dBW}] &= -204\,[\mathrm{dBW/Hz}] + B\,[\mathrm{dBHz}] + F\,[\mathrm{dB}] \end{aligned}`}
        />
        <Prose>
          <p>
            Mit dem geforderten Mindest-SNR folgt die kleinste zulässige Empfangsleistung (S. 247) und daraus der
            Systemwert <M>{String.raw`L_\mathrm{sys}`}</M>: die größte Streckendämpfung, die das System verkraftet.
          </p>
        </Prose>
        <Eq
          tex={String.raw`P_{e,\min} = \mathit{SNR}_{\min}\, P_n \quad\text{bzw.}\quad P_{e,\min}\,[\mathrm{dBW}] = \mathit{SNR}_{\min}\,[\mathrm{dB}] + P_n\,[\mathrm{dBW}]`}
          label="S. 247"
        />
        <Eq
          num="12.11"
          tex={String.raw`L_\mathrm{sys} = 10\log\frac{P_s}{P_n} = 10\log\frac{P_s}{P_{e,\min}}\,\frac{P_{e,\min}}{P_n} = L\,[\mathrm{dB}] + \mathit{SNR}_{\min}\,[\mathrm{dB}]`}
        />
        <VizCard
          title="Thermisches Rauschen und minimale Empfangsleistung"
          eqs={["12.12", "12.13", "12.14", "S. 247"]}
          observe={[
            "Bei B = 1 Hz und F = 0 dB liest man die Rauschleistungsdichte k_B·290 K ≈ −174 dBm/Hz direkt ab.",
            "Zehnfache Bandbreite → +10 dB Rauschen. Die Rauschzahl F verschiebt die Gerade einfach parallel nach oben.",
            "Beispiel 2,4 GHz: −174 + 63 + 7 = −104 dBm; mit 20 dB SNR muss Pₑ ≥ −84 dBm sein.",
            "JWST: Tä = 140 K liegt unter 290 K – die Rauschdichte ist −207,1 dBW/Hz statt −204 dBW/Hz.",
          ]}
        >
          <NoisePower />
        </VizCard>
      </Section>

      {/* ------------------------------------------------------------ 12.3 */}
      <Section id="12.3" title="Pegelplan">
        <Prose>
          <p>
            Der Pegelplan (Abb. 12.2) stellt (12.9) als Treppe dar: Von links startet man bei der Sendeleistung, zieht
            Verluste ab, addiert Gewinne und zieht die Ausbreitungsdämpfung ab – so erreicht man{" "}
            <M>{String.raw`P_e`}</M>. Von rechts baut man die Rauschleistung aus <M>{String.raw`k_B T`}</M>, Bandbreite
            und Rauschzahl auf (12.14). In der Mitte treffen sich beide Ketten; ihr Abstand ist das SNR. Ist die
            Sendeleistung gesucht, rechnet man wie auf den Folien vom Rauschen über das geforderte SNR rückwärts.
          </p>
        </Prose>
        <VizCard
          title="Interaktiver Pegelplan"
          eqs={["12.8", "12.9", "12.11", "12.14", "S. 247"]}
          observe={[
            "Preset „Beispiel 2,4 GHz“: Pₛ = 5 dBm, Pₑ = −84 dBm, Pₙ = −104 dBm – wie in Abb. 12.2.",
            "Mit „Weiter ›“ den JWST-Pegelplan in der Reihenfolge der Folien aufbauen: kT → B → F → SNR → … → Pₛ = 16,4 dBW.",
            "Die Zeichnung ist maßstäblich: Die Ausbreitungsdämpfung dominiert alles, Kabelverluste sind kleine Stufen.",
            "Umschalten auf „SNR gesucht“ und B verdoppeln: Das SNR sinkt um 3 dB, die linke Kette bleibt unverändert.",
          ]}
          caption="Alle Pegel in dB; Verluste und Dämpfungen werden abgezogen, Gewinne addiert. Rechts: Pₙ = k_B T + B + F."
        >
          <Pegelplan />
        </VizCard>
        <Note kind="hinweis" title="Zahlen auf den Folien">
          <p>
            Beim JWST nennen Angabe und Tabelle (S. 260/261) Sendeverluste von 2,6 dB, in der Pegelplan-Abbildung (S. 262)
            sind 2,5 dB eingezeichnet. Nur mit 2,5 dB ergeben sich exakt EIRP = 56,4 dBW und{" "}
            <M>{String.raw`P_s = 16{,}4\ \mathrm{dBW}`}</M>; mit 2,6 dB erhält man 16,5 dBW. Die 43,7 W auf S. 272
            entsprechen dem gerundeten Wert <M>{String.raw`10^{1{,}64}\ \mathrm{W}`}</M>. Bei der ursprünglichen Angabe
            (900 MHz, 20 kHz) zeigt der Pegelplan im Übungsskriptum den Empfangsantennengewinn als Pfeil nach unten und
            kommt so auf 7 dBm; mit +10 dBi ergibt sich <M>{String.raw`P_s = -13\ \mathrm{dBm}`}</M>.
          </p>
        </Note>

        <Prose>
          <p>
            <strong>Pegelplan am Beispiel des James Webb Space Telescope.</strong> Das JWST sendet aus bis zu 1,8 Mio km
            Entfernung bei 25,9 GHz mit 40 MHz Bandbreite. Die Gewinne der beiden Parabolspiegel folgen aus (12.5) mit
            der wirksamen Fläche <M>{String.raw`A_e = \frac{D^2\pi}{4}\,w`}</M> (Flächenwirkungsgrad <M>w</M>, Übung 21),
            also <M>{String.raw`G = \frac{4\pi}{\lambda^2}\,A\,w`}</M> (Fragenkatalog, Frage 47).
          </p>
        </Prose>
        <VizCard
          title="JWST-Downlink: von den Systemdaten zur Sendeleistung"
          eqs={["12.5", "12.10", "12.12", "Übung 21"]}
          observe={[
            "Mit den Folienwerten reproduziert die Tabelle 42,5 dBi, 77,1 dBi, 245,8 dB, −207,1 dBW/Hz und Pₛ ≈ 16,4 dBW.",
            "Höhere Frequenz bei festen Spiegeln: Gₛ und Gₑ wachsen je mit f² (zusammen +40 dB pro Dekade), L_iso nur um 20 dB pro Dekade – die nötige Pₛ sinkt um 20 dB pro Dekade (12.7).",
            "Doppelte Bandbreite (mehr Datenrate) kostet 3 dB mehr Sendeleistung.",
            "Die atmosphärische Absorption Lₐ = 2,8 dB und die Verluste sind dabei als feste Werte der Folie übernommen.",
          ]}
          caption="Feste Daten: Ø 0,6 m (w = 0,675), Ø 34 m (w = 0,6), Lᵥ,ₛ = 2,5 dB, Lₐ = 2,8 dB, Lᵥ,ₑ = 0,8 dB, SNR = 15,2 dB, Tä = 140 K."
        >
          <JwstDownlink />
        </VizCard>
      </Section>

      {/* ------------------------------------------------------------ 12.4 */}
      <Section id="12.4" title="Radar">
        <Prose>
          <p>
            Beim Radar läuft die Welle zweimal: Der Sender erzeugt am Ziel die Strahlungsdichte <M>{String.raw`T_i`}</M>;
            das Ziel fängt mit seinem Rückstreuquerschnitt <M>\sigma</M> die Leistung <M>{String.raw`P_i = T_i\sigma`}</M>{" "}
            auf und strahlt sie – im einfachsten Modell isotrop – wieder ab. Am Empfänger (beim monostatischen Radar
            dieselbe Antenne, <M>{String.raw`G_e = G_s`}</M>) kommt davon wieder nur der Anteil{" "}
            <M>{String.raw`A_e/(4\pi d^2)`}</M> an.
          </p>
        </Prose>
        <Eq num="12.15" tex={String.raw`T_i = \frac{P_s G_s}{4\pi d^2}`} />
        <Eq
          num="12.16"
          tex={String.raw`P_e = T_e A_e = \frac{T_i\,\sigma}{4\pi d^2} A_e = \frac{P_s G_s\,\sigma}{(4\pi d^2)^2}\,\frac{\lambda^2}{4\pi}\, G_e`}
        />
        <Eq num="12.17" boxed label="Radargleichung (isotrop rückstreuend)" tex={String.raw`\frac{P_e}{P_s} = \sigma\, G_s^2 \left(\frac{\lambda}{4\pi}\right)^2 \frac{1}{4\pi d^4}`} />
        <Prose>
          <p>
            Ein „Katzenauge“ (Retroreflektor) streut nicht isotrop, sondern wirkt wie eine Antenne der Fläche <M>A</M>,
            die die Leistung gebündelt zurückschickt. Sein Rückstreuquerschnitt wächst daher mit{" "}
            <M>{String.raw`1/\lambda^2`}</M>. In Übung 22 wird dafür die wirksame Fläche <M>{String.raw`A w`}</M>{" "}
            eingesetzt; für den Mond verwendet Übung 21 <M>{String.raw`\sigma = \frac{D_M^2\pi}{4}\, r`}</M>.
          </p>
        </Prose>
        <Eq num="12.18" boxed label="Katzenauge (anisotrop)" tex={String.raw`\sigma = A G = A\,\frac{4\pi}{\lambda^2}\,A = 4\pi\,\frac{A^2}{\lambda^2}`} />
        <VizCard
          title="Radar: Echo mit 1/d⁴ und maximale Reichweite"
          eqs={["12.6", "12.17", "12.18", "Übung 21, 22, 26"]}
          observe={[
            "Das Radarecho fällt mit 40 dB pro Dekade, die Einwegverbindung nur mit 20 dB – doppelte Entfernung kostet 12 dB statt 6 dB.",
            "Flughafenradar: Mit 44 dBW und SNR_min = 13 dB reicht das Radar bis d_max ≈ 113 km. +12 dB Sendeleistung verdoppeln d_max nur.",
            "Mond: 613 W genügen für 20 dB SNR (Übung 21). Katzenauge: 6,43 kW bei 1,5 GHz – schiebe f auf 15 GHz: Gewinn² und σ wachsen, nötig sind nur noch 0,64 W (Übung 22).",
            "Beim Flughafenradar ist der Gewinn fest vorgegeben: Dort sinkt Pₑ mit steigender Frequenz (λ² in 12.17).",
          ]}
          caption="Rote Linien: Pₑ,min = Pₙ + SNR_min (S. 247) und die daraus folgende Reichweite d_max. Punkt: Zielentfernung d₀ der jeweiligen Aufgabe."
        >
          <RadarRange />
        </VizCard>
        <Note kind="merke" title="1/d⁴ im Vergleich zu 1/d²">
          <p>
            Die isotrope Rückstreuung ist eine Fiktion – das „primitivste Modell“ (Notiz auf S. 273); reale Ziele streuen
            stark richtungsabhängig. Auch (12.18) ist „sehr stark vereinfacht“ und gilt für ein kooperatives Ziel
            („Freund“). Unabhängig vom Modell bleibt aber: Weil die Welle zweimal die Strecke <M>d</M> durchläuft,
            nimmt das Echo mit <M>{String.raw`1/d^4`}</M> ab.
          </p>
        </Note>
        <Note kind="hinweis" title="Zahlen in Übung 22">
          <p>
            Die in Übung 22 angegebenen Sendeleistungen 6,43 kW und 0,64 W entsprechen 68,1 dBm bzw. 28,1 dBm; die dort
            zusätzlich genannten 70,5 dBm und 30,5 dBm passen nicht zu den Watt-Werten. Die Abbildung oben rechnet mit
            (12.17) und kommt auf die Watt-Werte.
          </p>
        </Note>
        <Questions
          items={[
            {
              q: "Richtfunkstrecke bei 25 GHz: Pₛ = 17 dBm, Gₛ = 19,5 dBi, Gₑ = 15 dBi, d = 1,5 km. Wie groß ist die Leistung am Empfänger (in dBm)?",
              a: (
                <p>
                  <M>{String.raw`L_\mathrm{ISO} = -20\log\frac{\lambda}{4\pi d} = 123{,}9\ \mathrm{dB}`}</M> mit λ = 12 mm,
                  also nach (12.9) <M>{String.raw`P_e = 17 + 19{,}5 - 123{,}9 + 15 \approx -72{,}4\ \mathrm{dBm}`}</M>.
                </p>
              ),
            },
            {
              q: "Mobilfunk bei 1,8 GHz: B = 200 kHz, F = 6 dB, SNR_min = 13 dB, Gₑ = −8 dBi, Gₛ = 13 dBi, Pₛ = 17 dBm. Wie groß darf die Ausbreitungsdämpfung höchstens sein, und welcher Entfernung entspricht das?",
              a: (
                <p>
                  (12.14): <M>{String.raw`P_n = -174 + 53 + 6 = -115\ \mathrm{dBm}`}</M>, also{" "}
                  <M>{String.raw`P_{e,\min} = -102\ \mathrm{dBm}`}</M>. Aus (12.9):{" "}
                  <M>{String.raw`L_\mathrm{ISO,max} = 17 + 13 - 8 + 102 = 124\ \mathrm{dB}`}</M>; mit (12.10) und λ = 16,7 cm
                  folgt d ≈ 21 km.
                </p>
              ),
            },
            {
              q: "Schiffsradar bei 14 GHz mit 37 dBi: Ein kreisförmiger Retroreflektor (Ø 35 cm) ist 5 km entfernt. Wie groß sind σ und das Echo bei Pₛ = 800 W? Bis zu welcher Entfernung wird er bei Pₑ,min = −90 dBm erkannt?",
              a: (
                <p>
                  (12.18) mit <M>{String.raw`A = \pi\,(0{,}175\ \mathrm{m})^2`}</M>: σ ≈ 254 m². (12.17):{" "}
                  <M>{String.raw`P_e \approx -57{,}3\ \mathrm{dBm}`}</M>. Es fehlen 32,7 dB bis −90 dBm; wegen{" "}
                  <M>{String.raw`d^4`}</M> wächst die Reichweite um den Faktor <M>{String.raw`10^{32{,}7/40} \approx 6{,}6`}</M>{" "}
                  auf etwa 33 km.
                </p>
              ),
            },
            {
              q: "Wie lautet der Zusammenhang zwischen wirksamer Antennenfläche und Antennengewinn mit Flächenwirkungsgrad w?",
              a: (
                <p>
                  <M>{String.raw`G = \frac{4\pi}{\lambda^2}\, A\, w`}</M> – das ist (12.5) mit <M>{String.raw`A_e = A w`}</M>.
                </p>
              ),
            },
          ]}
        />
      </Section>
    </ChapterShell>
  );
}
