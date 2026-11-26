import type { Metadata } from "next";
import { ChapterShell, Note, Prose, Questions, Section, Sub, VizCard } from "@/components/course/Course";
import { Eq, M } from "@/components/math/Tex";
import { chapter } from "@/lib/chapters";
import { RayleighPhase } from "@/components/chapters/k11/RayleighPhase";
import { DipolePattern } from "@/components/chapters/k11/DipolePattern";
import { SolidAngle } from "@/components/chapters/k11/SolidAngle";
import { ApertureGain } from "@/components/chapters/k11/ApertureGain";
import { EirpModel } from "@/components/chapters/k11/EirpModel";
import { RadiationResistance } from "@/components/chapters/k11/RadiationResistance";
import { Vswr } from "@/components/chapters/k11/Vswr";
import { MeanEffectiveGain } from "@/components/chapters/k11/MeanEffectiveGain";

export const metadata: Metadata = { title: `Kapitel 11 · ${chapter(11).title}` };

const toc = [
  { id: "11.1", title: "Lösungsansätze" },
  { id: "11.2", title: "Fernfeld und Rayleighdistanz" },
  { id: "11.3", title: "Richtdiagramm" },
  { id: "11.4", title: "Richtfaktor, Gewinn, Fläche, EIRP" },
  { id: "11.5", title: "Polarisation" },
  { id: "11.6", title: "Impedanz" },
  { id: "11.7", title: "Bandbreite und Anpassung" },
  { id: "11.8", title: "Reziprozität" },
  { id: "11.9", title: "Mean Effective Gain" },
  { id: "11.10", title: "Antennenformen" },
];

export default function Page() {
  return (
    <ChapterShell
      n={11}
      toc={toc}
      intro={
        <p>
          Eine Antenne wandelt die Leistung auf einer Leitung in eine Welle im freien Raum um, und umgekehrt. Weit
          genug von ihr entfernt, jenseits der <strong>Rayleighdistanz</strong>, sieht jede Antenne aus wie eine
          Punktquelle mit einer Kugelwelle, deren Stärke von der Richtung abhängt. Diese Richtungsabhängigkeit fasst das{" "}
          <strong>Richtdiagramm</strong> <M>{String.raw`f(\vartheta,\varphi)`}</M> zusammen. Daraus folgen
          äquivalenter Raumwinkel, Richtfaktor und Gewinn, bei Aperturantennen direkt aus der Fläche. Danach geht es um
          die elektrische Seite: Strahlungswiderstand, Anpassung an die Leitung, Bandbreite. Zum Schluss folgt der{" "}
          <strong>Mean Effective Gain</strong> eines Mobiltelefons.
        </p>
      }
    >
      {/* ------------------------------------------------------------ 11.1 */}
      <Section id="11.1" title="Lösungsansätze">
        <Prose>
          <p>
            Die Felder einer Antenne werden nicht direkt aus den Maxwellgleichungen berechnet, sondern über das
            Vektorpotential <M>{String.raw`\vec A`}</M>. Aus ihm folgen beide Felder (Folie S. 190):
          </p>
        </Prose>
        <Eq tex={String.raw`\vec B = \nabla\times\vec A, \qquad \vec E = -\nabla\Phi - j\omega\vec A`} />
        <Prose>
          <p>
            Mit der Lorenz-Konvention <M>{String.raw`\nabla\cdot\vec A = -j\omega\varepsilon\mu\,\Phi`}</M> bleibt die
            inhomogene Helmholtz-Gleichung <M>{String.raw`\nabla^2\vec A + k^2\vec A = -\mu\vec S_e`}</M> mit der
            Stromdichte <M>{String.raw`\vec S_e`}</M> als Quelle. Ihre Lösung ist eine Überlagerung von Kugelwellen, die
            von jedem Quellpunkt <M>{String.raw`\vec r'`}</M> ausgehen:
          </p>
        </Prose>
        <Eq
          num="11.1"
          boxed
          label="Vektorpotential einer Stromverteilung"
          tex={String.raw`\vec A(\vec r) = \mu\int_{V'} \vec S_e(\vec r')\,\frac{e^{-jk|\vec r-\vec r'|}}{4\pi\,|\vec r-\vec r'|}\,dV'`}
        />
        <Eq tex={String.raw`\vec H = \frac{1}{\mu}\nabla\times\vec A, \qquad j\omega\varepsilon\vec E = \frac{1}{\mu}\nabla\times(\nabla\times\vec A) - \vec S_e`} />
      </Section>

      {/* ------------------------------------------------------------ 11.2 */}
      <Section id="11.2" title="Fernfeld und Rayleighdistanz">
        <Prose>
          <p>
            Im Fernfeld ist der Aufpunkt weit weg von der Quelle, <M>{String.raw`|\vec r'| \ll |\vec r| = r`}</M> (11.2).
            Der Ursprung liegt am Rand des Quellgebiets. Der Abstand <M>{String.raw`|\vec r-\vec r'|`}</M> wird
            unterschiedlich genau genähert, je nachdem, wo er in (11.1) steht. Im <em>Nenner</em> (Betrag) reicht{" "}
            <M>{String.raw`|\vec r-\vec r'| \approx r`}</M> (11.3). In der <em>Phase</em> braucht man einen Term mehr,
            weil schon ein Wegunterschied von <M>{String.raw`\lambda/2`}</M> das Vorzeichen umdreht:
          </p>
        </Prose>
        <Eq num="11.4" tex={String.raw`|\vec r-\vec r'| \approx r - r'\cos\psi`} />
        <Eq
          num="11.5"
          boxed
          label="Fernfeld: Kugelwelle × Strahlungsvektor"
          tex={String.raw`\vec A = \mu\,\frac{e^{-jkr}}{4\pi r}\int_{V'}\vec S_e\,e^{+jkr'\cos\psi}\,dV' = \mu\,\frac{e^{-jkr}}{4\pi r}\,\vec N(\vartheta,\varphi)`}
        />
        <Prose>
          <p>
            Der Strahlungsvektor <M>{String.raw`\vec N`}</M> hängt nur noch von der Richtung ab. Wie groß ist der
            Fehler der Näherung (11.4)? Der exakte Abstand ist
          </p>
        </Prose>
        <Eq
          num="11.6"
          tex={String.raw`|\vec r-\vec r'| = \sqrt{(r-r'\cos\psi)^2 + r'^2\sin^2\psi} = (r-r'\cos\psi)\Bigl[1 + \frac{1}{2}\,\frac{r'^2\sin^2\psi}{(r-r'\cos\psi)^2} - \dots\Bigr]`}
        />
        <Eq num="11.7" tex={String.raw`\Delta\alpha = k\,\Delta r = \frac{2\pi}{\lambda}\,\frac{r'^2\sin^2\psi}{2\,(r-r'\cos\psi)}`} />
        <Prose>
          <p>
            Am größten ist der Fehler für <M>{String.raw`\psi = \pi/2`}</M>. Dann gilt{" "}
            <M>{String.raw`\Delta\alpha_{max} = \pi r'^2/(\lambda r)`}</M> (11.8). Toleriert man{" "}
            <M>{String.raw`\pi/2`}</M> (entspricht <M>{String.raw`\lambda/4`}</M>) am Rand der größten Querabmessung{" "}
            <M>D</M>, so gilt <M>{String.raw`\frac{\pi}{2} = \frac{\pi}{\lambda}\frac{D^2}{r_R}`}</M> (11.9), und daraus
            folgt:
          </p>
        </Prose>
        <Eq num="11.10" boxed label="Rayleighdistanz" tex={String.raw`r_R = \frac{2D^2}{\lambda}\quad(+\lambda)`} />
        <VizCard
          title="Phasenfehler der Fernfeldnäherung"
          eqs={["11.6", "11.7", "11.8", "11.10"]}
          observe={[
            <>
              Links: Der Phasenfehler wächst quadratisch mit dem Ort <M>{String.raw`r'`}</M> auf der Antenne. Am Rand (
              <M>{String.raw`r' = D`}</M>) ist er am größten. Erst wenn auch dort die Linie π/2 nicht überschritten wird,
              liegt der Aufpunkt im Fernfeld.
            </>,
            <>
              Rechts (doppelt logarithmisch): Der Randfehler fällt wie <M>{String.raw`1/r`}</M>. Bei der Rayleighdistanz
              schneidet er genau die Toleranzlinie. Weit innerhalb von <M>{String.raw`r_R`}</M> versagt die Näherung (11.7);
              dort weicht die exakte Kurve ab.
            </>,
            <>
              Schalte auf „10°“ (Übung 18): Der Phasenfehler soll nur noch 0,175 rad betragen, und der nötige Abstand
              steigt um den Faktor 9 auf etwa 500 m.
            </>,
            <>
              Verdopple <M>D</M>: <M>{String.raw`r_R`}</M> vervierfacht sich. Verdopple <M>f</M>: <M>{String.raw`r_R`}</M>{" "}
              verdoppelt sich. Große Antennen bei hohen Frequenzen brauchen sehr lange Messstrecken.
            </>,
          ]}
        >
          <RayleighPhase />
        </VizCard>
        <Note kind="merke">
          Gewinn und Richtdiagramm sind Fernfeldgrößen und dürfen nur jenseits der Rayleighdistanz gemessen werden.
          Für Messungen nimmt man in der Praxis einige <M>{String.raw`r_R`}</M>. <M>D</M> ist die{" "}
          <em>größte</em> Querabmessung, bei einem Rechteck also die Diagonale (Übung 18, BSP 31).
        </Note>
      </Section>

      {/* ------------------------------------------------------------ 11.3 */}
      <Section id="11.3" title="Richtdiagramm">
        <Prose>
          <p>
            Im Fernfeld hat die Welle nur die transversalen Komponenten <M>{String.raw`E_\vartheta`}</M> und{" "}
            <M>{String.raw`H_\varphi`}</M>, und beide nehmen mit <M>{String.raw`1/r`}</M> ab. Normiert man auf den Wert in
            Hauptstrahlrichtung, fällt der Abstand heraus. Übrig bleibt die Richtcharakteristik:
          </p>
        </Prose>
        <Eq
          num="11.11"
          boxed
          label="Richtcharakteristik"
          tex={String.raw`\frac{|E_\vartheta(\vartheta,\varphi)|}{|E_\vartheta(\vartheta_{max},\varphi_{max})|} = \frac{|H_\varphi(\vartheta,\varphi)|}{|H_\varphi(\vartheta_{max},\varphi_{max})|} = f(\vartheta,\varphi)`}
        />
        <Prose>
          <p>
            Für den Hertz’schen Dipol (<M>{String.raw`s \ll \lambda`}</M>, entlang der z-Achse) liegt das Maximum bei{" "}
            <M>{String.raw`\vartheta_{max} = \pi/2`}</M> (11.12), <M>{String.raw`\varphi_{max}`}</M> ist beliebig (11.13):
          </p>
        </Prose>
        <Eq
          num="11.14"
          tex={String.raw`\frac{E_\vartheta}{E_\vartheta(\pi/2)} = \frac{H_\varphi}{H_\varphi(\pi/2)} = f(\vartheta,\varphi) = \sin\vartheta`}
        />
        <VizCard
          title="Richtdiagramm des Hertz’schen Dipols"
          eqs={["11.11", "11.14", "11.22"]}
          observe={[
            <>
              E-Ebene (Schnitt mit der x/z-Ebene): zwei Kreise. In Richtung der Dipolachse (ϑ = 0° und 180°) strahlt der
              Dipol nicht. H-Ebene (x/y-Ebene): ein Kreis, d. h. der Dipol strahlt rundum gleich (Rundstrahler).
            </>,
            <>
              Klicke in die E-Ebene oder verschiebe die Sonde: Im räumlichen Bild steht <M>{String.raw`E_\vartheta`}</M>{" "}
              tangential zu den Meridianen, <M>{String.raw`H_\varphi`}</M> tangential zu den Breitenkreisen. Beide
              Pfeile werden mit <M>{String.raw`\sin\vartheta`}</M> kürzer.
            </>,
            <>
              Schalte auf „Leistung |f|²“: Die Halbwertspunkte (−3 dB) liegen bei 45° und 135°, die Halbwertsbreite ist
              also 90°. Im Feldstärkediagramm liegen sie bei <M>{String.raw`f = 1/\sqrt2 \approx 0{,}71`}</M>.
            </>,
            <>
              In dB sieht man, wie schnell das Diagramm zur Achse hin abfällt: Bei ϑ = 10° liegt es schon 15 dB unter dem
              Maximum.
            </>,
          ]}
        >
          <DipolePattern />
        </VizCard>
      </Section>

      {/* ------------------------------------------------------------ 11.4 */}
      <Section id="11.4" title="Richtfaktor, Gewinn, Fläche, EIRP">
        <Prose>
          <p>
            Die Strahlungsintensität ist die Leistung pro Raumwinkel. Sie hängt nicht vom Abstand ab:{" "}
            <M>{String.raw`\phi = r^2\,\mathrm{Re}\{\vec T\}\cdot\vec e_r`}</M> (11.15) mit dem komplexen
            Poyntingvektor <M>{String.raw`\vec T = \frac12\vec E\times\vec H^*`}</M> (11.16). Die gesamte abgestrahlte
            Leistung ist das Integral über eine Kugel:
          </p>
        </Prose>
        <Eq num="11.18" tex={String.raw`P_r = \frac12\,\mathrm{Re}\Bigl\{\oint (\vec E\times\vec H^*)\cdot\vec e_r\,df\Bigr\}`} />
        <Eq num="11.19" tex={String.raw`df = r^2\sin\vartheta\,d\vartheta\,d\varphi = r^2\,d\Omega`} />
        <Eq num="11.20" tex={String.raw`P_r = \int \phi\,d\Omega = \phi_{max}\int\frac{\phi}{\phi_{max}}\,d\Omega`} />
        <Prose>
          <p>
            Weil die Leistung mit dem Quadrat der Feldstärke geht, ist{" "}
            <M>{String.raw`\phi/\phi_{max} = |f|^2`}</M> (11.22). Dann ist{" "}
            <M>{String.raw`P_r = \phi_{max}\int|f|^2\,d\Omega = \phi_{max}\,\Omega_{\ddot a}`}</M> (11.23), mit dem{" "}
            <strong>äquivalenten Raumwinkel</strong> als Maß für die Bündelung:
          </p>
        </Prose>
        <Eq
          num="11.24"
          boxed
          label="Äquivalenter Raumwinkel"
          tex={String.raw`\Omega_{\ddot a} = \int_0^{2\pi}\!\!\int_0^{\pi} |f(\vartheta,\varphi)|^2\,\sin\vartheta\,d\vartheta\,d\varphi`}
        />
        <Eq
          num="11.25"
          boxed
          label="Richtfaktor (Direktivität)"
          tex={String.raw`D = \frac{4\pi}{\Omega_{\ddot a}} = \frac{\text{max. Strahlungsintensität}}{\text{mittl. Strahlungsintensität}}`}
        />
        <Prose>
          <p>
            Anschaulich: Würde die Antenne innerhalb von <M>{String.raw`\Omega_{\ddot a}`}</M> überall mit der maximalen
            Intensität strahlen und außerhalb gar nicht, hätte sie dieselbe Leistung („Fläche = Fläche“, Folie S. 208).
            Der Richtfaktor sagt nichts über die Eingangsleistung oder Verluste aus. Das leistet erst der{" "}
            <strong>Gewinn</strong>, der immer auf eine Referenzantenne bezogen wird:
          </p>
        </Prose>
        <Eq
          num="11.41"
          tex={String.raw`G_{REF} = \frac{P_{L,REF}}{P_{L,DUT}}\cdot\frac{|E_{\vartheta,DUT}|^2_{max}}{|E_{\vartheta,REF}|^2_{max}}`}
        />
        <Prose>
          <p>
            Mit dem Hertz’schen Dipol als Referenz (<M>{String.raw`P_{r,HD} = \frac{\pi\eta}{3}\frac{s^2}{\lambda^2}|I|^2`}</M>,
            11.27) und dem Wirkungsgrad <M>{String.raw`e_{DUT}`}</M> der Antenne folgt
          </p>
        </Prose>
        <Eq num="11.42" tex={String.raw`G_{HD} = e_{DUT}\,\frac{8\pi/3}{\int_0^{2\pi}\!\int_0^{\pi} |f|^2\sin\vartheta\,d\vartheta\,d\varphi}`} />
        <Eq num="11.45" boxed label="verlustlos" tex={String.raw`G_{HD} = \frac{8\pi/3}{\Omega_{\ddot a}} = \frac{2}{3}\,G_{Iso}, \qquad D = \frac{4\pi}{\Omega_{\ddot a}} = G_{Iso}`} />
        <VizCard
          title="Äquivalenter Raumwinkel, Richtfaktor und Gewinn"
          eqs={["11.22", "11.24", "11.25", "11.42", "11.45"]}
          observe={[
            <>
              Rechts ist der Integrand von (11.24) über ϑ aufgetragen. Die blaue Fläche ist <M>{String.raw`\Omega_{\ddot a}`}</M>
              . Die gestrichelte Fläche hat denselben Inhalt, ist aber überall „voll“: Das ist der äquivalente Kegel (bzw.
              beim Dipol ein Gürtel um den Äquator).
            </>,
            <>
              Hertz’scher Dipol: <M>{String.raw`\Omega_{\ddot a} = 8\pi/3`}</M>, <M>{String.raw`D = 1{,}5`}</M> ≙ 1,76 dBi,{" "}
              <M>{String.raw`G_{HD} = 1`}</M>. Der gestrichelte Kreis links ist die mittlere Intensität{" "}
              <M>{String.raw`1/D`}</M>, also die Leistung eines Isotropstrahlers.
            </>,
            <>
              Übung 17 (<M>{String.raw`\cos^{7/2}\vartheta`}</M>): <M>{String.raw`\Omega_{\ddot a} = \pi/4`}</M>, D = 16.
              Mit 10 % Wärmeverlust (e = 0,9) wird <M>{String.raw`G_{ISO} = 14{,}4`}</M>. Der Richtfaktor ändert sich dabei
              nicht.
            </>,
            <>
              Übung 16 (<M>{String.raw`\cos^{80}\vartheta`}</M>): D = 322 bei einer Halbwertsbreite von 10,66°. Die
              Schätzformeln 41253/Δα² und 52525/Δα² liefern 363 und 462; sie überschätzen den Gewinn, weil das Diagramm
              keine scharfe Kante hat.
            </>,
          ]}
        >
          <SolidAngle />
        </VizCard>
        <Note kind="pruefung" title="Gewinnangaben umrechnen">
          Der Hertz’sche Dipol hat gegenüber dem Isotropstrahler den Gewinn 1,5 ≙ 1,76 dB, der λ/2-Dipol 1,64 ≙ 2,15 dB
          (Folie S. 211). Ein Gewinn über dem Hertz’schen Dipol ist also um 1,76 dB kleiner als derselbe Gewinn in dBi.
          Gewinne verschiedener Antennen vergleicht man über{" "}
          <M>{String.raw`G_1/G_2 = G_{1,ISO}/G_{2,ISO}`}</M>. Das Verhältnis der Richtfaktoren reicht dafür nicht, weil
          es die Verluste nicht enthält (Übung 15).
        </Note>

        <Sub id="11.4.4" title="Fläche und Gewinn">
          <Prose>
            <p>
              Eine Apertur der Fläche <M>A</M> sei gleichförmig mit <M>{String.raw`E_0`}</M> belegt. Sie strahlt{" "}
              <M>{String.raw`P_s = \frac{E_0^2}{2\eta}A`}</M> (11.49) ab. In Hauptstrahlrichtung entsteht im Fernfeld{" "}
              <M>{String.raw`|E_e| = \frac{A}{\lambda r}E_0`}</M> (11.47), also{" "}
              <M>{String.raw`T_e = |E_e|^2/(2\eta)`}</M> (11.48). Vergleicht man mit{" "}
              <M>{String.raw`T_e(r) = \frac{G\,P_s}{4\pi r^2}`}</M> (11.46), fällt <M>r</M> heraus:
            </p>
          </Prose>
          <Eq num="11.50" tex={String.raw`G = \frac{4\pi r^2\,T_e}{P_s} = \frac{4\pi A}{\lambda^2}`} />
          <Eq
            num="11.51"
            boxed
            label="Gewinn aus der Fläche"
            tex={String.raw`G_{iso} = \frac{4\pi}{\lambda^2}\,A\,w = \frac{4\pi}{\lambda^2}\,A_e`}
          />
          <Prose>
            <p>
              Die tatsächliche Fläche <M>A</M> wird mit dem Flächenwirkungsgrad <M>w</M> zur wirksamen Fläche{" "}
              <M>{String.raw`A_e`}</M>. Der Wirkungsgrad sinkt z. B. durch ungleichmäßige Belegung, Abschattung durch den
              Erreger oder Ungenauigkeiten der Oberfläche. Als Empfangsantenne nimmt die Antenne{" "}
              <M>{String.raw`P_E = A\,T_E`}</M> auf (11.52).
            </p>
          </Prose>
          <VizCard
            title="Gewinn einer Parabolantenne aus ihrer Fläche"
            eqs={["11.50", "11.51", "11.10"]}
            observe={[
              <>
                Doppelter Durchmesser ergibt vierfache Fläche, also +6 dB Gewinn. Doppelte Frequenz ergibt ebenfalls +6 dB,
                denn entscheidend ist die Fläche in Einheiten von <M>{String.raw`\lambda^2`}</M>.
              </>,
              <>
                Der Flächenwirkungsgrad wirkt wie eine kleinere Antenne: Der gestrichelte Kreis rechts hat den Durchmesser{" "}
                <M>{String.raw`D_{eff} = D\sqrt w`}</M> aus Übung 21. <M>{String.raw`w = 0{,}5`}</M> kostet 3 dB.
              </>,
              <>
                Je größer die Antenne in Wellenlängen ist, desto schmaler wird die Keule:{" "}
                <M>{String.raw`\theta_{3dB} \approx \lambda/D_{eff}`}</M>. Gleichzeitig wächst die Rayleighdistanz mit{" "}
                <M>{String.raw`D^2`}</M>.
              </>,
              <>
                Übung 21: 7-m-Spiegel, <M>{String.raw`w = 0{,}7`}</M>, 1,5 GHz: <M>{String.raw`A_e = 26{,}9\ \mathrm{m^2}`}</M>,{" "}
                <M>{String.raw`\theta_{3dB} = 0{,}034\ \mathrm{rad}`}</M> ≈ 2°.
              </>,
            ]}
          >
            <ApertureGain />
          </VizCard>
        </Sub>

        <Prose>
          <p>
            <strong>EIRP.</strong> Für die Funkfeldplanung ersetzt man die reale Antenne mit Eingangsleistung{" "}
            <M>{String.raw`P_L`}</M> durch ein Modell: einen Isotropstrahler, der in alle Richtungen so stark strahlt
            wie die reale Antenne in ihrer Hauptstrahlrichtung (Folie S. 215). Seine Leistung ist die äquivalente
            isotrope Strahlungsleistung:
          </p>
        </Prose>
        <Eq
          num="11.53"
          tex={String.raw`G_{DUT/ISO} = \frac{EIRP}{P_{L,DUT}}\cdot\frac{|E_\vartheta|^2_{max,DUT}}{|E_\vartheta|^2_{max,ISO}}`}
        />
        <Eq num="11.54" boxed label="Äquivalente isotrope Strahlungsleistung" tex={String.raw`EIRP = P_L\,G_{Iso}`} />
        <VizCard
          title="Realität und Modell: Antenne mit P_L, Isotropstrahler mit EIRP"
          eqs={["11.46", "11.48", "11.54", "11.82"]}
          observe={[
            <>
              Die reale Antenne (durchgezogen) und der Isotropstrahler mit EIRP (gestrichelt) berühren sich genau in der
              Hauptstrahlrichtung. Nur dort stimmt das Modell. In allen anderen Richtungen strahlt die Antenne weniger.
            </>,
            <>
              Der innere Kreis ist ein Isotropstrahler mit derselben Leistung <M>{String.raw`P_L`}</M>. Sein Radius ist{" "}
              <M>{String.raw`1/\sqrt{G}`}</M>, weil die Feldstärke mit der Wurzel der Leistung geht.
            </>,
            <>
              BSP 26: Ein Hertz’scher Dipol soll in 1 km Entfernung unter 45° die Feldstärke 0,01 V/m erzeugen. Dazu
              braucht er 2,22 W. Nach (11.28) gilt{" "}
              <M>{String.raw`P_r = \bigl(\tfrac{|E|\,r}{\sin\vartheta}\bigr)^2\tfrac{4\pi}{3\eta}`}</M>.
            </>,
            <>
              ASTRA (BSP 34): 47 W mit 50 dBW EIRP ergibt <M>{String.raw`G_{ISO} = 33{,}3`}</M> dBi bzw.{" "}
              <M>{String.raw`G_{HD} = 31{,}5`}</M> dB. In dB wird alles zur Addition.
            </>,
          ]}
        >
          <EirpModel />
        </VizCard>
      </Section>

      {/* ------------------------------------------------------------ 11.5 */}
      <Section id="11.5" title="Polarisation">
        <Prose>
          <p>
            Eine Antenne strahlt nie rein in einer Polarisation. Die Kreuzpolarisationsentkopplung (XPD) gibt an, wie weit
            die unerwünschte Komponente unter der gewünschten liegt. Ohne besondere Maßnahmen liegt sie bei etwa 10 dB,
            erreichbar sind 15–25 dB.
          </p>
          <p>
            Zirkulare Polarisation erzeugt z. B. die <strong>Drehkreuzantenne</strong>: zwei gekreuzte Dipole, von denen
            einer über eine <M>{String.raw`\lambda/4`}</M>-Umwegleitung (90°) gespeist wird. Mit{" "}
            <M>{String.raw`Z_A \approx 50\ \Omega`}</M> je Dipol ergibt die Parallelschaltung 25 Ω für die Speiseleitung.
            Empfängt man damit eine linear polarisierte Welle, verliert man 3 dB.
          </p>
        </Prose>
      </Section>

      {/* ------------------------------------------------------------ 11.6 */}
      <Section id="11.6" title="Impedanz">
        <Prose>
          <p>
            Von der Leitung aus gesehen ist die Antenne eine komplexe Last. Ihr Realteil setzt sich aus dem
            Strahlungswiderstand <M>{String.raw`R_S`}</M> (die abgestrahlte Leistung) und dem Verlustwiderstand{" "}
            <M>{String.raw`R_V`}</M> (Wärme) zusammen:
          </p>
        </Prose>
        <Eq num="11.58, S. 220" tex={String.raw`P = \frac12|I|^2 Z_A, \qquad Z_A = R_A + jX_A, \qquad R_A = R_S + R_V`} />
        <Eq tex={String.raw`\eta_{eff} = \frac{R_S}{R_S + R_V} = \frac{R_S}{R_A}\qquad\text{(Folie S. 220)}`} />
        <Prose>
          <p>
            Für den Hertz’schen Dipol lässt sich <M>{String.raw`R_S`}</M> aus der Fernfeldleistung berechnen. Mit{" "}
            <M>{String.raw`|H_\varphi| = |E_\vartheta|/\eta`}</M> (11.69) und dem Fernfeld (11.71) gilt
          </p>
        </Prose>
        <Eq num="11.71" tex={String.raw`E_\vartheta = j\eta\,\frac{I s}{2\lambda}\,\frac{e^{-jkr}}{r}\,\sin\vartheta`} />
        <Eq num="11.72" tex={String.raw`P_r = \frac{\eta|I|^2 s^2}{8\lambda^2}\,2\pi\int_0^\pi \sin^3\vartheta\,d\vartheta`} />
        <Eq num="11.73" tex={String.raw`P_r = \frac13\,\pi\eta\,\frac{s^2}{\lambda^2}\,|I|^2`} />
        <Eq num="11.74" boxed label="Strahlungswiderstand des Hertz’schen Dipols" tex={String.raw`R_A = \frac23\,\pi\eta\,\frac{s^2}{\lambda^2}`} />
        <VizCard
          title="Kurze Antennen: kleiner Strahlungswiderstand, große Verluste"
          eqs={["11.73", "11.74", "Folie S. 220"]}
          observe={[
            <>
              <M>{String.raw`R_S`}</M> geht mit <M>{String.raw`(s/\lambda)^2`}</M>: Eine zehnmal kürzere Antenne hat einen
              hundertmal kleineren Strahlungswiderstand (Steigung 2 im doppelt logarithmischen Bild).
            </>,
            <>
              Frage 69: Eine 10 m lange Antenne bei 300 kHz (λ = 1 km) ist ein Hertz’scher Dipol mit{" "}
              <M>{String.raw`R_S \approx 0{,}08\ \Omega`}</M>. Schon 1 Ω Verlustwiderstand frisst über 90 % der
              Leistung.
            </>,
            <>
              Rechts schneiden sich die Kurven bei <M>{String.raw`R_S = R_V`}</M> (Effizienz 50 %). Die Effizienz geht als
              Wirkungsgrad direkt in den Gewinn ein: <M>{String.raw`G_{ISO} = \eta_{eff}\cdot 1{,}5`}</M>.
            </>,
            <>
              Für 1 W Strahlungsleistung braucht der Dipol mit <M>{String.raw`s = \lambda/100`}</M> nach (11.73) etwa 5 A.
            </>,
          ]}
        >
          <RadiationResistance />
        </VizCard>
        <Note kind="merke">
          <M>{String.raw`R_A \ll \eta = 377\ \Omega`}</M>: Der Hertz’sche Dipol hat einen sehr kleinen
          Strahlungswiderstand, daher sind Verluste bei ihm besonders schlimm. Zusätzlich ist er stark kapazitiv:{" "}
          <M>{String.raw`X_A`}</M> ist negativ und betragsmäßig sehr groß, sodass <M>{String.raw`|Z_A|`}</M> groß wird.
        </Note>
      </Section>

      {/* ------------------------------------------------------------ 11.7 */}
      <Section id="11.7" title="Bandbreite und Anpassung">
        <Prose>
          <p>
            Die Bandbreite einer Antenne ist durch die Frequenzabhängigkeit von Gewinn, Richtcharakteristik,
            Eingangsimpedanz und Polarisation bestimmt. Meist ist die Impedanz der begrenzende Faktor. Die volle
            Wirkleistung wird nur bei konjugiert komplexer Anpassung übertragen,{" "}
            <M>{String.raw`Z'_G = Z_A^*`}</M> (Gl. 11.66, S. 224). Weicht <M>{String.raw`Z_A`}</M> vom
            Leitungswellenwiderstand <M>{String.raw`Z_L`}</M> ab, wird ein Teil der Welle reflektiert (7.25), und auf der
            Leitung bildet sich eine Stehwelle (7.3):
          </p>
        </Prose>
        <Eq num="7.25" tex={String.raw`\rho_A = \frac{R_A - Z_L}{R_A + Z_L}`} />
        <Eq num="11.67, S. 224" boxed label="Stehwellenverhältnis" tex={String.raw`m = \mathrm{VSWR} = \frac{1+|\rho|}{1-|\rho|} = \frac{|U_{max}|}{|U_{min}|}`} />
        <div className="overflow-x-auto">
          <table className="mx-auto border-collapse text-sm tabular-nums">
            <tbody>
              <tr className="border-b border-border">
                <th className="px-3 py-1 text-left font-medium text-fg-2">m = VSWR</th>
                {["1", "1,2", "1,92", "2", "3"].map((v) => (
                  <td key={v} className="px-3 py-1 text-center font-mono">
                    {v}
                  </td>
                ))}
              </tr>
              <tr>
                <th className="px-3 py-1 text-left font-medium text-fg-2">|ρ| in dB</th>
                {["−∞", "−20", "−10", "−9,54", "−6"].map((v) => (
                  <td key={v} className="px-3 py-1 text-center font-mono">
                    {v}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <Prose>
          <p>
            Als Bandbreite gilt meist der Frequenzbereich, in dem <M>{String.raw`m \le 2`}</M> ist (Folie S. 224, Tabelle
            ebenda).
          </p>
        </Prose>
        <VizCard
          title="Stehwelle auf der Speiseleitung"
          eqs={["7.3", "7.25", "11.67, S. 224"]}
          observe={[
            <>
              Angepasst (50 Ω an 50 Ω): Es gibt keine reflektierte Welle. Die Einhüllende ist flach, die Welle läuft nur
              zur Antenne hin, m = 1.
            </>,
            <>
              Wendelantenne mit ≈ 130 Ω an 50 Ω: |ρ| = 0,44, m = 2,6. Die Spannung schwankt zwischen{" "}
              <M>{String.raw`1-|\rho|`}</M> und <M>{String.raw`1+|\rho|`}</M>; die Maxima liegen λ/2 auseinander.
            </>,
            <>
              Frage 59: Ein Ganzwellendipol mit ≈ 4 kΩ an einem 50-Ω-Koaxkabel ergibt m = 80. Fast alles wird reflektiert,
              und ohne Anpassnetzwerk zwischen Leitung und Antenne geht es nicht.
            </>,
            <>
              Der Hertz’sche Dipol (sehr kleiner Realteil, großer kapazitiver Blindanteil) reflektiert praktisch
              vollständig: |ρ| ≈ 1, eine reine Stehwelle mit Nullstellen.
            </>,
          ]}
        >
          <Vswr />
        </VizCard>
        <Note kind="hinweis">
          Der Blindanteil <M>{String.raw`X_A`}</M> beim Hertz’schen Dipol ist hier nur als Größenordnung angenommen
          („negativ und sehr groß“, Folie S. 222). Der Reflexionsfaktor (7.25) ist für reelles <M>{String.raw`R_A`}</M>{" "}
          angegeben; die Abbildung setzt die komplexe Antennenimpedanz <M>{String.raw`Z_A`}</M> ein.
        </Note>
      </Section>

      {/* ------------------------------------------------------------ 11.8 */}
      <Section id="11.8" title="Reziprozität">
        <Prose>
          <p>
            Eine Antenne hat beim Senden und beim Empfangen dieselbe Richtcharakteristik und denselben Gewinn. Für eine
            Strecke zwischen zwei Antennen gilt
          </p>
        </Prose>
        <Eq num="11.81" tex={String.raw`\frac{P_{S1}}{P_{E2}} = \frac{P_{S2}}{P_{E1}}`} />
        <Prose>
          <p>
            Die Dämpfung ist in beiden Richtungen gleich. Deshalb darf man eine Antenne als Sender vermessen und die
            Ergebnisse für den Empfang verwenden. Das Signal-Rausch-Verhältnis ist dagegen <em>nicht</em> reziprok, weil
            das Rauschen an beiden Enden verschieden ist.
          </p>
        </Prose>
      </Section>

      {/* ------------------------------------------------------------ 11.9 */}
      <Section id="11.9" title="Mean Effective Gain">
        <Prose>
          <p>
            Der Gewinn ist eine Angabe für die Hauptstrahlrichtung. Ein Mobiltelefon empfängt aber Wellen aus vielen
            Richtungen, je nach Umgebung und Haltung. Man gewichtet den richtungsabhängigen Gewinn deshalb mit der
            Wahrscheinlichkeitsdichte <M>{String.raw`p(\vartheta,\varphi)`}</M> der Einfallsrichtungen:
          </p>
        </Prose>
        <Eq
          num="11.82"
          tex={String.raw`G(\vartheta,\varphi) = \frac{P_{L,REF}}{P_{L,DUT}}\,\frac{|E_{DUT}(\vartheta,\varphi)|^2}{|E_{REF}(\vartheta,\varphi)|^2} = G_{REF}\,\frac{|f_{DUT}(\vartheta,\varphi)|^2}{|f_{REF}(\vartheta,\varphi)|^2}`}
        />
        <Eq num="11.83" boxed label="Mean Effective Gain" tex={String.raw`MEG = \int_{4\pi} G(\vartheta,\varphi)\,p(\vartheta,\varphi)\,d\Omega`} />
        <Prose>
          <p>
            In Übung 19 wird die Telefonantenne als Rahmenantenne mit <M>{String.raw`f = \sin\vartheta`}</M> modelliert,
            also wie ein Hertz’scher Dipol mit <M>{String.raw`G_{ISO} = 1{,}5`}</M>. Die Wellen fallen wegen der
            Abschattung durch den Kopf nur aus <M>{String.raw`0 \le \varphi \le 180°`}</M> und{" "}
            <M>{String.raw`10° \le \vartheta \le 70°`}</M> ein, dort aber gleich wahrscheinlich:
          </p>
        </Prose>
        <Eq
          tex={String.raw`MEG = G_{ISO}\,\frac{\int_0^{\pi}d\varphi\int_{10°}^{70°}\sin^3\vartheta\,d\vartheta}{\int_0^{\pi}d\varphi\int_{10°}^{70°}d\vartheta} = 0{,}48 \qquad\text{(Übung 19)}`}
        />
        <VizCard
          title="Mean Effective Gain eines Mobiltelefons"
          eqs={["11.82", "11.83", "Übung 19"]}
          observe={[
            <>
              Senkrecht gehaltenes Telefon mit dem Einfallsbereich aus Übung 19: MEG = 0,48 ≙ −3,2 dBi. Das ist fast 5 dB
              weniger als <M>{String.raw`G_{ISO}`}</M>, weil viele Wellen von schräg oben kommen, wo der Dipol schwach ist.
            </>,
            <>
              Wähle „horizontaler Einfall“: Jetzt kommen die Wellen dort an, wo <M>{String.raw`G_{ISO}`}</M> erreicht wird
              (x/y-Ebene), und der MEG liegt nahe 1,5. Neigst du das Telefon, sinkt er, wie in Übung 19 beschrieben.
            </>,
            <>
              Mit dem Einfallsbereich aus Übung 19 (eher von oben) kann eine Neigung den MEG dagegen sogar erhöhen. Der MEG
              ist keine Eigenschaft der Antenne allein, sondern hängt von der Einfallsverteilung{" "}
              <M>{String.raw`p(\vartheta,\varphi)`}</M> ab.
            </>,
            <>
              Die Farbkarte zeigt <M>{String.raw`G(\vartheta,\varphi)`}</M> über Azimut und Zenitwinkel. Beim gekippten
              Telefon wandern die Nullstellen (helle Bereiche) von den Polen weg.
            </>,
          ]}
        >
          <MeanEffectiveGain />
        </VizCard>
        <Note kind="hinweis" title="Zur Mittelung in Übung 19">
          Die Übung mittelt <M>{String.raw`G\sin\vartheta`}</M> über <M>{String.raw`d\vartheta\,d\varphi`}</M> (Nenner{" "}
          <M>{String.raw`\int\!\int d\vartheta\,d\varphi`}</M>), nicht über den Raumwinkel. Die Abbildung rechnet genau so,
          damit der Wert 0,48 herauskommt. Mittelt man stattdessen über <M>{String.raw`d\Omega`}</M>, ergibt sich ein
          etwas anderer Wert.
        </Note>
      </Section>

      {/* ------------------------------------------------------------ 11.10 */}
      <Section id="11.10" title="Antennenformen">
        <Prose>
          <p>
            <strong>Abgestimmte (schmalbandige) Antennen.</strong> Der <em>Halbwellendipol</em> wird im Strombauch
            gespeist („stromgespeist“) und ist mit typisch 60–80 Ω niederohmig. Seine Impedanz{" "}
            <M>{String.raw`Z(z) = U(z)/I(z)`}</M> (11.76) ändert sich um die Resonanzfrequenz, und die Güte bestimmt die
            Bandbreite:
          </p>
        </Prose>
        <Eq num="11.77" tex={String.raw`Q = \frac{\omega}{2R_A}\,\frac{\partial X_A}{\partial\omega}\Big|_{\omega_0}`} />
        <Eq num="11.78" tex={String.raw`\Delta\omega = \frac{\omega_0}{Q}`} />
        <Prose>
          <p>
            Typisch ist eine relative Bandbreite <M>{String.raw`\Delta\omega/\omega_0 = 1/Q`}</M> von etwa 10 %. Der{" "}
            <em>Ganzwellendipol</em> wird im Spannungsbauch gespeist („spannungsgespeist“) und ist hochohmig. Seine
            Admittanz <M>{String.raw`Y_A = G_A + jB_A`}</M> hat einen Realteil mit <M>{String.raw`1/G_A = R_A`}</M> von
            typisch einigen kΩ. Analog zu (11.77) gilt{" "}
            <M>{String.raw`Q = \frac{\omega}{2G_A}\frac{\partial B_A}{\partial\omega}`}</M> (11.79).
          </p>
          <p>
            <strong>Wendelantenne.</strong> Ein Draht ist zu einer Wendel mit Durchmesser <M>D</M>, Steigungswinkel{" "}
            <M>{String.raw`\psi`}</M> und <M>n</M> Windungen gewickelt. Gesamtlänge{" "}
            <M>{String.raw`L = n s`}</M> (11.55), Drahtlänge einer Windung{" "}
            <M>{String.raw`l = \pi D/\cos\psi`}</M> (11.56), Ganghöhe{" "}
            <M>{String.raw`s = l\sin\psi = \pi D\tan\psi`}</M> (11.57). Die Strahlung einer Windung addiert sich in
            Achsrichtung phasenrichtig, wenn
          </p>
        </Prose>
        <Eq num="11.58, S. 231" tex={String.raw`k_{Wendel}\,l - k_0\,s = 2\pi\nu, \qquad k_{Wendel} = \frac{\omega}{v},\quad k_0 = \frac{\omega}{c_0}`} />
        <Prose>
          <p>
            Mit <M>{String.raw`l \approx \pi D \approx \lambda_0`}</M> und <M>{String.raw`\nu = 1`}</M> (11.61) folgt{" "}
            <M>{String.raw`l = (\lambda_0 + s)\,v/c_0`}</M> (11.62). Die Bedingung bleibt in einem breiten Bereich{" "}
            <M>{String.raw`\tfrac34\lambda_0 < \lambda < \tfrac43\lambda_0`}</M> (11.63) näherungsweise erfüllt, weil sich{" "}
            <M>v</M> mitändert. Die Wendel strahlt zirkular polarisiert in Achsrichtung, ihre Impedanz liegt bei etwa
            130 Ω.
          </p>
          <p>
            <strong>Breitbandantennen.</strong> Die <em>Beverage-Antenne</em> ist ein einige 100 m langer Draht, der am
            Ende mit seinem Wellenwiderstand abgeschlossen ist. Auf ihm läuft eine Wanderwelle ohne Reflexion, deshalb
            ist er breitbandig. Frequenzunabhängige Antennen sind nur durch Winkel beschrieben, z. B. die logarithmische
            Spirale <M>{String.raw`r = r_0\,e^{a\psi}`}</M> (11.80). Die <em>logarithmisch-periodische</em> Antenne
            besteht aus Dipolen mit <M>{String.raw`l_{n+1} = \tau\,l_n`}</M>. Für eine tiefere Frequenz ergänzt man ein
            Element der Länge <M>{String.raw`l/\tau`}</M>.
          </p>
          <p>
            <strong>Aperturantennen.</strong> Hornstrahler (Pyramiden-, Sektor-, Kegelhorn) führen die Welle aus dem
            Hohlleiter allmählich in den freien Raum über. „Im Horn Anpassung auf 377 Ω.“ Parabolspiegel mit zentraler
            oder Offset-Speisung bündeln die Welle des Erregers (z. B. LNB beim Satellitenempfang). Ihr Gewinn folgt aus
            der Fläche nach (11.51).
          </p>
        </Prose>
        <Note kind="hinweis">
          Die Richtdiagramme von λ/2-, λ- und 3λ/2-Dipol auf Folie S. 230 sind ohne Formel angegeben und werden hier daher
          nicht berechnet. Merke: Mit wachsender Länge wird die Hauptkeule schmaler, und ab λ entstehen Nebenkeulen.
        </Note>
      </Section>

      <Questions
        items={[
          {
            q: "Was ist die Rayleighdistanz und wie kommt sie zustande? (Frage 41)",
            a: (
              <p>
                Ab dieser Entfernung gilt die Fernfeldnäherung (11.4). Der Phasenfehler am Rand der größten Querabmessung{" "}
                <M>D</M> ist dort höchstens <M>{String.raw`\pi/2`}</M> (≙ λ/4). Aus (11.8) und (11.9) folgt{" "}
                <M>{String.raw`r_R = 2D^2/\lambda`}</M>. Gewinnmessungen müssen weiter entfernt stattfinden.
              </p>
            ),
          },
          {
            q: "Patch-Array 16 × 16 bei 5,2 GHz (Elementabstand λ/2). Wie groß ist die Rayleighdistanz, und welcher Abstand ist für einen Phasenfehler von nur 10° nötig? (Übung 18)",
            a: (
              <p>
                λ = 57,7 mm, Diagonale <M>{String.raw`D = \sqrt2\cdot 31\cdot\lambda/2 = 1{,}26\ \mathrm{m}`}</M>, also{" "}
                <M>{String.raw`r_R = 2D^2/\lambda + \lambda = 55{,}5\ \mathrm{m}`}</M>. Für 10° = 0,175 rad aus (11.8):{" "}
                <M>{String.raw`r = \pi D^2/(0{,}175\,\lambda) \approx 500\ \mathrm{m}`}</M>.
              </p>
            ),
          },
          {
            q: "Wie sieht die Richtcharakteristik des Hertz’schen Dipols aus, und wie groß ist sein Gewinn? (Frage 42)",
            a: (
              <p>
                <M>{String.raw`f = \sin\vartheta`}</M> (11.14): In der E-Ebene zwei Kreise, in der H-Ebene ein Kreis.{" "}
                <M>{String.raw`\Omega_{\ddot a} = 8\pi/3`}</M>, also <M>{String.raw`G_{ISO} = 3/2`}</M> ≙ 1,76 dBi.
              </p>
            ),
          },
          {
            q: "Eine Antenne strahlt nur in den oberen Halbraum mit f = cos^{7/2} ϑ. Wie groß sind Ω_ä, D und G_ISO, wenn 10 % der Leistung in Wärme umgesetzt werden? (Übung 17)",
            a: (
              <p>
                (11.24): <M>{String.raw`\Omega_{\ddot a} = 2\pi\int_0^{\pi/2}\cos^7\vartheta\sin\vartheta\,d\vartheta = 2\pi/8 = \pi/4`}</M>.
                (11.25): <M>{String.raw`D = 16`}</M>. Mit e = 0,9: <M>{String.raw`G_{ISO} = 14{,}4`}</M>.
              </p>
            ),
          },
          {
            q: "Ein Hertz’scher Dipol soll bei 700 MHz in 1000 m Entfernung unter 45° Elevation die Feldstärke 0,01 V/m erzeugen. Welche Leistung muss er abstrahlen? (BSP 26)",
            a: (
              <p>
                Aus (11.28): <M>{String.raw`P_r = \bigl(\tfrac{|E|\,r}{\sin\vartheta}\bigr)^2\,\tfrac{4\pi}{3\eta} \approx 2{,}22\ \mathrm{W}`}</M>.
                Die Frequenz spielt dafür keine Rolle.
              </p>
            ),
          },
          {
            q: "Ein Satellit strahlt mit 47 W eine EIRP von 50 dBW ab (11 GHz). Wie groß ist der Gewinn über ISO und über HD, und wie groß ist der Spiegel bei w = 0,8? (BSP 34)",
            a: (
              <p>
                (11.54): <M>{String.raw`G_{ISO} = 50 - 10\log 47 = 33{,}3\ \mathrm{dBi}`}</M>,{" "}
                <M>{String.raw`G_{HD} = 33{,}3 - 1{,}76 = 31{,}5\ \mathrm{dB}`}</M>. Aus (11.51) mit λ = 2,73 cm:{" "}
                <M>{String.raw`A = G\lambda^2/(4\pi w)`}</M>, also <M>{String.raw`D \approx 0{,}45\ \mathrm{m}`}</M>.
              </p>
            ),
          },
          {
            q: "Eine 10 m lange Antenne wird bei 300 kHz betrieben. Wie verhält sie sich? (Frage 69)",
            a: (
              <p>
                λ = 1 km, also <M>{String.raw`s/\lambda = 0{,}01`}</M>: Sie ist ein Hertz’scher Dipol mit{" "}
                <M>{String.raw`f = \sin\vartheta`}</M>. Ihr Strahlungswiderstand nach (11.74) ist nur etwa 0,08 Ω, daher
                dominieren die Verluste.
              </p>
            ),
          },
          {
            q: "Eine Antenne mit 4000 Ω soll über ein 50-Ω-Koaxkabel gespeist werden. Was ist zu tun? (Frage 59)",
            a: (
              <p>
                Ohne Anpassung: <M>{String.raw`|\rho| = 0{,}975`}</M>, <M>m = 80</M>. Zwischen Leitung und Antenne gehört
                ein Anpassnetzwerk, das konjugiert komplexe Anpassung <M>{String.raw`Z_G = Z_A^*`}</M> herstellt.
              </p>
            ),
          },
          {
            q: "Ordne zu: Halbwellendipol, Ganzwellendipol, Hertz’scher Dipol (Frage 64).",
            a: (
              <p>
                Halbwellendipol: niederohmig (60–80 Ω), stromgespeist. Ganzwellendipol: hochohmig (einige kΩ),
                spannungsgespeist. Hertz’scher Dipol: theoretisches Modell mit <M>{String.raw`s \ll \lambda`}</M>, sehr
                kleinem <M>{String.raw`R_A`}</M> und stark kapazitiv.
              </p>
            ),
          },
          {
            q: "Wie groß ist der MEG der Telefonantenne aus Übung 19, und warum ist er kleiner als G_ISO?",
            a: (
              <p>
                MEG = 0,48 ≙ −3,2 dBi. Die Wellen fallen unter 10…70° zur Vertikalen ein, also nicht dort, wo{" "}
                <M>{String.raw`f = \sin\vartheta`}</M> maximal ist. Für Mobiltelefone ist ein MEG um −10 dBi üblich
                (Frage 65).
              </p>
            ),
          },
        ]}
      />
    </ChapterShell>
  );
}
