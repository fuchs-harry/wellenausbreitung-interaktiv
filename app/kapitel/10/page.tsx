import type { Metadata } from "next";
import { ChapterShell, Note, Prose, Questions, Section, Sub, VizCard } from "@/components/course/Course";
import { Eq, M } from "@/components/math/Tex";
import { chapter } from "@/lib/chapters";
import { RoughSurface } from "@/components/chapters/k10/RoughSurface";
import { KnifeEdge } from "@/components/chapters/k10/KnifeEdge";
import { FresnelPhasor } from "@/components/chapters/k10/FresnelPhasor";
import { ShadowMap } from "@/components/chapters/k10/ShadowMap";
import { FresnelEllipsoid } from "@/components/chapters/k10/FresnelEllipsoid";

export const metadata: Metadata = { title: `Kapitel 10 · ${chapter(10).title}` };

const toc = [
  { id: "10.1", title: "Streuung" },
  { id: "10.1.1", title: "Die Kirchhoff-Theorie" },
  { id: "10.2", title: "Beugung" },
  { id: "10.2.1", title: "Beugung an einem Schirm" },
  { id: "10.3", title: "Fresnelzonen" },
];

export default function Page() {
  return (
    <ChapterShell
      n={10}
      toc={toc}
      intro={
        <p>
          Bisher hat sich die Welle ungestört ausgebreitet oder wurde an einer ebenen Grenzfläche gespiegelt. Jetzt stehen
          Hindernisse im Weg: Eine <strong>raue</strong> Fläche streut einen Teil der Leistung diffus, an einer{" "}
          <strong>Kante</strong> wird die Welle in den Schattenraum gebeugt, und eine Funkstrecke braucht mehr als eine
          freie Sichtlinie – die <strong>erste Fresnelzone</strong> muss frei bleiben. Den Unterschied zur ebenen Welle
          erklärt das Skriptum mit dem Huygens’schen Prinzip der Kugelwellen (Notiz auf Folie 130).
        </p>
      }
    >
      {/* ------------------------------------------------------------ 10.1 */}
      <Section id="10.1" title="Streuung">
        <Sub id="10.1.1" title="Die Kirchhoff-Theorie">
          <Prose>
            <p>
              Eine raue Oberfläche reflektiert nicht mehr nur spiegelnd, ein Teil der Leistung wird in viele Richtungen
              gestreut („diffuse Reflexion“). Die Kirchhoff-Theorie beschreibt den verbleibenden spiegelnden Anteil durch
              einen Faktor, der den Reflexionsfaktor <M>{String.raw`\Gamma_\mathrm{glatt}`}</M> der glatten Fläche
              verkleinert. Dabei ist <M>\sigma</M> die Streuung der Oberflächenhöhe (die Höhenstatistik wird meist
              gaußverteilt angenommen), <M>{String.raw`k = 2\pi/\lambda`}</M> die Wellenzahl (3.14) und{" "}
              <M>{String.raw`\Theta_e`}</M> der Einfallswinkel, wie in Kapitel 4 gegen die Flächennormale gemessen.
            </p>
          </Prose>
          <Eq
            num="10.1"
            boxed
            label="Rayleigh-Rauhigkeitsfaktor"
            tex={String.raw`\begin{aligned}\Gamma_\mathrm{rauh} &= \Gamma_\mathrm{glatt}\,\exp\!\left[-2\,(k\sigma\cos\Theta_e)^2\right] \\ &= \Gamma_\mathrm{glatt}\cdot \e^{-\frac{1}{2}(2k\sigma\cos\Theta_e)^2}\end{aligned}`}
          />
          <Prose>
            <p>
              Der Exponentialfaktor hängt nur von der Kombination <M>{String.raw`k\sigma\cos\Theta_e`}</M> ab. Ob eine
              Fläche „glatt“ wirkt, entscheidet also nicht die Rauigkeit <M>\sigma</M> allein, sondern <M>\sigma</M> im
              Verhältnis zur Wellenlänge – und der Einfallswinkel: Bei streifendem Einfall (
              <M>{String.raw`\Theta_e \to 90^\circ`}</M>) geht <M>{String.raw`\cos\Theta_e \to 0`}</M> und der Faktor
              gegen 1.
            </p>
          </Prose>
          <VizCard
            title="Spiegelnd oder diffus? Der Rauhigkeitsfaktor"
            eqs={["10.1", "3.14"]}
            observe={[
              "Voreinstellung f = 10 GHz (λ = 3 cm), σ = 3 mm, Θₑ = 30°: Vom spiegelnden Anteil bleibt der Faktor 0,55 übrig.",
              "Erhöhe die Frequenz: Dieselbe Fläche wird im Verhältnis zu λ rauer – der Punkt wandert nach rechts, der spiegelnde Strahl verblasst.",
              "Drehe Θₑ gegen 90°: Bei streifendem Einfall wirkt auch eine raue Fläche wieder glatt, die durchgezogene Kurve wird flacher.",
              "Senkrechter Einfall und σ/λ = 0,1: kσ ≈ 0,63, der Faktor ist nur noch e^(−0,79) ≈ 0,45.",
            ]}
            caption="Oben: Skizze (Höhenprofil nur zur Illustration; Stärke des spiegelnden Strahls ∝ Γ_rauh/Γ_glatt, diffuse Pfeile qualitativ). Unten: Gl. (10.1) über σ/λ, mit kσ = 2π·σ/λ."
          >
            <RoughSurface />
          </VizCard>
          <Note kind="hinweis" title="„Kapitel 4 war ‚spiegelnde‘ Reflexion“">
            <p>
              So steht es handschriftlich über Kapitel 10 (Folie 129). Die Fresnelschen Formeln aus Kapitel 4 liefern{" "}
              <M>{String.raw`\Gamma_\mathrm{glatt}`}</M>; (10.1) sagt, wie viel davon an einer rauen Fläche noch
              spiegelnd reflektiert wird. Die genauere „Störungstheorie“ wird in der LVA nicht behandelt.
            </p>
          </Note>
        </Sub>
      </Section>

      {/* ------------------------------------------------------------ 10.2 */}
      <Section id="10.2" title="Beugung">
        <Sub id="10.2.1" title="Beugung an einem Schirm">
          <Prose>
            <p>
              Nach der Strahlenoptik läge hinter einem Schirm ein scharfer Schatten – das gilt aber{" "}
              <strong>nur für f → ∞</strong> (Notiz auf Folie 129). Bei endlicher Wellenlänge gelangt auch Feld in den
              Schattenraum. Für einen dünnen Schirm („knife edge“) zwischen Sender und Empfänger gibt das Skriptum das
              Feld am Empfänger bezogen auf das Feld <M>{String.raw`E_0`}</M> ohne Schirm an:
            </p>
          </Prose>
          <Eq num="10.2" boxed tex={String.raw`E/E_0 = \tfrac{1}{2} - \exp(-\j\pi/4)\,\bigl[C(v) + \j S(v)\bigr]/\sqrt{2}`} />
          <Prose>
            <p>mit den Fresnelintegralen</p>
          </Prose>
          <Eq
            num="10.3"
            tex={String.raw`\begin{aligned} C(v) &= \int_0^v \cos\!\left(\pi t^2/2\right)\dd t \\ S(v) &= \int_0^v \sin\!\left(\pi t^2/2\right)\dd t \end{aligned}`}
          />
          <Prose>
            <p>
              Die ganze Geometrie steckt in einem einzigen Parameter <M>v</M>: der Höhe <M>h</M> der Schirmkante
              relativ zur Sichtverbindung, den Abständen <M>{String.raw`d_s`}</M> (Sender–Schirm) und{" "}
              <M>{String.raw`d_e`}</M> (Schirm–Empfänger) und der Wellenlänge.
            </p>
          </Prose>
          <Eq num="10.4" boxed tex={String.raw`v = h\sqrt{2/\lambda\,\left(1/d_s + 1/d_e\right)}`} />
          <VizCard
            title="Knife-Edge: vom Aufbau zu v und zur Dämpfung"
            eqs={["10.2", "10.3", "10.4"]}
            observe={[
              "Ziehe die Schirmkante (Kreis) oder nutze den Schieber: Bei h = 0 streift die Sichtlinie die Kante – v = 0, |E/E₀| = ½, also −6 dB.",
              "Ragt die Kante über die Sichtlinie (h > 0), fällt der Pegel stetig, aber nicht sprunghaft ab: bei v = 1 auf etwa −14 dB, bei v = 2,5 auf rund −21 dB.",
              "Ist die Sichtlinie frei (h < 0), schwankt der Pegel um 0 dB; das höchste Maximum (≈ +1,4 dB) liegt bei v ≈ −1,2.",
              "Erhöhe f bei festem h: v wächst mit 1/√λ, der Marker wandert nach außen – der Übergang wird geometrisch immer schärfer.",
            ]}
            caption="Kurve: Gl. (10.2), C und S durch numerische Integration von (10.3). Die Voreinstellung entspricht dem Laborversuch (10 GHz, dₛ = 91 cm, dₑ = 52,5 cm): dort ist v ≈ 0,1415 cm⁻¹ · h."
          >
            <KnifeEdge />
          </VizCard>
          <Note kind="hinweis" title="Vorzeichen von h und v">
            <p>
              Gl. (10.2) geht in der gedruckten Form für große positive <M>v</M> gegen 0 und für große negative{" "}
              <M>v</M> gegen 1. Positives <M>h</M> in (10.4) bedeutet also: Die Kante ragt in die Sichtverbindung
              hinein. So zählt auch das Laborprotokoll („mit steigendem h wird ein zunehmender Teil verdeckt“). Die
              Skizze auf Folie 130 zählt <M>h</M> dagegen von der Sichtlinie nach unten – deshalb ist das Diagramm dort
              an <M>v = 0</M> gespiegelt (Schatten links, Welligkeit rechts). Der Verlauf ist derselbe.
            </p>
          </Note>
          <Prose>
            <p>
              Woher kommt die Welligkeit im beleuchteten Bereich? (10.2) ist eine komplexe Zahl: der feste Anteil ½
              minus einen Zeiger, dessen Spitze mit <M>v</M> die Kurve <M>{String.raw`C(v) + \j S(v)`}</M> abfährt
              (gedreht um <M>{String.raw`-\pi/4`}</M>, skaliert mit <M>{String.raw`1/\sqrt 2`}</M>). In der komplexen
              Ebene ist <M>{String.raw`|E/E_0|`}</M> einfach der Abstand der Zeigerspitze vom Ursprung.
            </p>
          </Prose>
          <VizCard
            title="Fresnelintegrale und E/E₀ als Zeiger"
            eqs={["10.2", "10.3"]}
            observe={[
              "Bei v = 0 ist C = S = 0 und E/E₀ genau ½ – daher die −6 dB bei streifendem Einfall.",
              "Starte die Animation: Für v < 0 kreist die Zeigerspitze in einer Spirale um den Punkt 1, ihr Abstand vom Ursprung pendelt um 1 – das ist die Welligkeit.",
              "Für v > 0 läuft die Spitze spiralförmig in den Ursprung: |E/E₀| nimmt ohne Welligkeit ab (Schattenbereich).",
              "C(v) und S(v) pendeln für große |v| immer enger um ±½, weil der Integrand cos(πt²/2) bzw. sin(πt²/2) mit wachsendem t immer schneller oszilliert.",
            ]}
            caption="Violett: Ortskurve von E/E₀ für v = −8 … 8. Blau: Zeiger E/E₀. Orange: der an ½ angesetzte Anteil −e^(−jπ/4)·[C(v) + jS(v)]/√2. Gestrichelt: |E/E₀| = 1 (0 dB)."
          >
            <FresnelPhasor />
          </VizCard>
          <Prose>
            <p>
              Mit (10.4) lässt sich das Feld nicht nur am Empfänger, sondern an jedem Punkt hinter dem Schirm angeben:
              Für einen Aufpunkt im Abstand <M>x</M> hinter dem Schirm ist <M>{String.raw`d_e = x`}</M>, und <M>h</M> ist
              die Höhe der Kante über der Verbindungslinie vom Sender zu diesem Punkt. So wird sichtbar, warum es scharfe
              Schatten nur für <M>{String.raw`f \to \infty`}</M> gibt.
            </p>
          </Prose>
          <VizCard
            title="Schattenbild hinter dem Schirm"
            eqs={["10.2", "10.4"]}
            observe={[
              "Erhöhe f: Der Übergang von hell nach dunkel wird schmaler und rückt an die geometrische Schattengrenze heran – für f → ∞ entstünde der scharfe Schatten der Strahlenoptik.",
              "Direkt hinter dem Schirm ist der Übergang schmal, weiter weg verbreitert er sich (dₑ = x steckt in v).",
              "Im beleuchteten Bereich laufen Streifen parallel zur Schattengrenze: die Welligkeit aus den vorigen Abbildungen, jetzt räumlich.",
              "Fahre mit der Maus über das Bild oder tippe darauf: Unten stehen v und der Pegel am Aufpunkt. Das Quadrat ist der Empfänger des Laborversuchs.",
            ]}
            caption="Sender 91 cm vor dem Schirm wie im Laborversuch. Farbe: |E/E₀| nach (10.2), bezogen auf das Feld ohne Schirm. Achsen nicht maßstabsgleich."
          >
            <ShadowMap />
          </VizCard>
          <Note kind="hinweis" title="Das Knife-Edge-Experiment (S. 184–186)">
            <p>
              Das Skriptum zeigt dazu einen Laborversuch aus einem anonymisierten Studierendenprotokoll: Ein Hornstrahler
              bei 10 GHz (<M>{String.raw`\lambda = 3`}</M> cm) strahlt auf einen Metallschirm im Abstand{" "}
              <M>{String.raw`d_s = 91`}</M> cm, die Empfangsantenne steht <M>{String.raw`d_e = 52{,}5`}</M> cm dahinter.
              Ein Netzwerkanalysator misst <M>{String.raw`|S_{21}|`}</M>, während der Schirm von <M>h = -20</M> cm bis{" "}
              <M>h = 28</M> cm verschoben wird; mit (10.4) ist dabei <M>{String.raw`v \approx 0{,}1415\,\mathrm{cm}^{-1}\cdot h`}</M>.
              Die gemessene Welligkeit bestätigt (10.2): Lage der Maxima und Minima stimmen mit der Theorie überein,
              Abweichungen werden Streuung an anderen Flächen im Labor zugeschrieben.
            </p>
          </Note>
          <Note kind="hinweis" title="Polarisation">
            <p>
              (10.2) hängt nicht von der Polarisation ab. Laut Fragenkatalog sind in unmittelbarer Nähe beugender Kanten
              aber polarisationsabhängige Beugungseffekte zu beobachten.
            </p>
          </Note>
        </Sub>
      </Section>

      {/* ------------------------------------------------------------ 10.3 */}
      <Section id="10.3" title="Fresnelzonen">
        <Prose>
          <p>
            „Wann habe ich ~ Freiraumausbreitung?“ fragt die Notiz auf Folie 61. Eine freie Sichtlinie allein reicht nicht.
            Alle Punkte, über die der Weg von S nach E um <M>{String.raw`\Delta d = \lambda/2`}</M> länger ist als die
            direkte Strecke, bilden das <strong>erste Fresnel-Ellipsoid</strong> mit S und E als Brennpunkten. Folie 62
            deutet das mit dem Huygens-Prinzip: Elementarwellen vom Rand der 1. Zone haben den Umweg{" "}
            <M>{String.raw`\Delta d = \lambda/2`}</M>; weiter außen folgen die 2., 3., … Zone. Den Radius in der
            Streckenmitte gibt (10.5) näherungsweise an, und dieser Freiraum <M>h</M> sollte unter der Sichtlinie
            bleiben:
          </p>
        </Prose>
        <Eq num="10.5" boxed label="Erste Fresnelzone frei" tex={String.raw`h > r \doteq \sqrt{\frac{d\lambda}{4}}`} />
        <Prose>
          <p>
            Folie 63 zeigt, was ein Hindernis in der Streckenmitte kostet: die Dämpfung <M>\alpha</M> über dem Freiraum{" "}
            <M>h</M>, normiert auf <M>r</M>. Die Abbildung rechnet das direkt mit den Skriptumsgleichungen nach: (10.4)
            mit <M>{String.raw`d_s = d_e = d/2`}</M> liefert <M>v</M>, (10.2) daraus <M>E/E_0</M>, und die Achse ist{" "}
            <M>h</M> geteilt durch <M>r</M> aus (10.5). Das Minuszeichen kommt daher, dass Folie 63 <M>h</M> von der
            Sichtlinie <em>nach unten</em> zählt (<M>h &gt; 0</M>: Hindernis unter der Sichtlinie), (10.4) aber nach oben:
          </p>
        </Prose>
        <Eq
          tex={String.raw`v = -h\sqrt{\frac{2}{\lambda}\left(\frac{1}{d/2} + \frac{1}{d/2}\right)}, \qquad \alpha = 20\log\left|E/E_0\right|`}
        />
        <VizCard
          title="Erstes Fresnel-Ellipsoid und Hindernisdämpfung"
          eqs={["10.5", "10.4", "10.2", "Folie 63"]}
          observe={[
            "Ziehe die Spitze des Hindernisses: Liegt sie genau auf der Sichtlinie (h = 0), beträgt α = −6 dB; ragt sie um r über die Sichtlinie (h/r = −1), rund −16 dB – wie auf Folie 63.",
            "Ab h ≈ r bleibt α innerhalb von etwa ±1 dB um 0 dB: praktisch Freiraumausbreitung. Am Rand des Ellipsoids ist der Umweg Δd ≈ λ/2.",
            "Erhöhe f oder verkürze d: r wird kleiner (r ∝ √(dλ)), dasselbe Hindernis (h in Metern fest) liegt relativ weiter außen – der Marker wandert nach rechts.",
            "Die Kurve α(h/r) selbst ändert sich mit d und f nicht.",
          ]}
          caption="Vertikale stark überhöht und auf r normiert. Δd = |SP| + |PE| − d ist der Umweg über die Hindernisspitze P (reine Geometrie)."
        >
          <FresnelEllipsoid />
        </VizCard>
        <Note kind="merke" title="„Erste Fresnelzone muss frei bleiben!“">
          <p>
            Für Freiraumausbreitung reicht die freie Sichtlinie nicht: Hindernisse müssen um mehr als{" "}
            <M>{String.raw`r \doteq \sqrt{d\lambda/4}`}</M> unter der Sichtlinie bleiben. Streift ein Hindernis die
            Sichtlinie gerade, fehlen schon 6 dB.
          </p>
        </Note>
        <Questions
          items={[
            {
              q: "Was ist die Bedingung für eine Line-Of-Sight (LOS) Verbindung?",
              a: (
                <p>
                  Die erste Fresnelzone muss frei sein, <M>{String.raw`r = \sqrt{d\lambda/4}`}</M> (10.5). Dann liegt die
                  Dämpfung nach Folie 63 nur noch innerhalb von etwa ±1 dB um den Freiraumwert.
                </p>
              ),
            },
            {
              q: "Prüfungsaufgabe (BSP 38, 4.2): Zwei Antennen in 15 m und 250 m Höhe, horizontal 800 m voneinander entfernt, f = 2 GHz. Ragt der Boden in die erste Fresnelzone?",
              a: (
                <p>
                  <M>{String.raw`\lambda = c_0/f = 15`}</M> cm, direkte Strecke{" "}
                  <M>{String.raw`d = \sqrt{800^2 + 235^2}\ \mathrm{m} \approx 834\ \mathrm{m}`}</M>. Mit (10.5):{" "}
                  <M>{String.raw`r \doteq \sqrt{d\lambda/4} \approx 5{,}6`}</M> m. Das Ellipsoid ist nirgends breiter als{" "}
                  <M>r</M>, die Sichtlinie verläuft aber überall mindestens 15 m über dem Boden – der Boden ragt nicht in
                  die erste Fresnelzone.
                </p>
              ),
            },
          ]}
        />
      </Section>
    </ChapterShell>
  );
}
