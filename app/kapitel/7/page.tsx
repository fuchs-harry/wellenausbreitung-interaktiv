import type { Metadata } from "next";
import { ChapterShell, Note, Prose, Questions, Section, Sub, VizCard } from "@/components/course/Course";
import { Eq, M } from "@/components/math/Tex";
import { chapter } from "@/lib/chapters";
import { fmt } from "@/lib/format";
import { CoaxFieldPicture } from "@/components/chapters/k7/CoaxFieldPicture";
import { HeavisideLine } from "@/components/chapters/k7/HeavisideLine";
import { LineConstants } from "@/components/chapters/k7/LineConstants";
import { AttenuationFrequency } from "@/components/chapters/k7/AttenuationFrequency";
import { OptimumRatio } from "@/components/chapters/k7/OptimumRatio";
import { StepSpace } from "@/components/chapters/k7/StepSpace";
import { StepTime } from "@/components/chapters/k7/StepTime";
import {
  attenuation,
  capacitancePerLength,
  conductancePerLength,
  inductancePerLength,
  npToDb,
  ratioForZ,
  resistancePerLength,
} from "@/components/chapters/k7/physics";

export const metadata: Metadata = { title: `Kapitel 7 · ${chapter(7).title}` };

const toc = [
  { id: "7.1", title: "Überblick" },
  { id: "7.2", title: "Feldwellenwiderstand, Kapazitäts- & Induktivitätsbelag" },
  { id: "7.2.1", title: "Feldbild" },
  { id: "7.2.2", title: "Leitungstheorie" },
  { id: "7.2.3", title: "Induktivitätsbelag" },
  { id: "7.2.4", title: "Kapazitätsbelag" },
  { id: "7.2.5", title: "Widerstands- und Ableitungsbelag" },
  { id: "7.3", title: "Dämpfung der Koaxialleitung" },
  { id: "7.3.1", title: "Minimale Dämpfung" },
  { id: "7.3.2", title: "Maximale Spannungsfestigkeit" },
  { id: "7.4", title: "Betrachtung im Zeitbereich" },
];

// Prüfungsbeispiele aus dem Fragenkatalog (BSP 12 und BSP 13), mit den Formeln dieses Kapitels gerechnet
const bsp12ri = 8.5 / ratioForZ(60, 1); // Gl. (7.12)
const bsp13x = ratioForZ(50, 2.35);
const bsp13ri = 7.3 / bsp13x;
const bsp13 = (() => {
  const w = 2 * Math.PI * 8e9;
  const C = capacitancePerLength(bsp13x, 2.35);
  const p = {
    L: inductancePerLength(bsp13x),
    C,
    R: resistancePerLength(w, 5.7e7, bsp13ri * 1e-3, 7.3e-3),
    G: conductancePerLength(w, C, 1e-3),
  };
  return attenuation(p, w);
})();

export default function Page() {
  return (
    <ChapterShell
      n={7}
      toc={toc}
      intro={
        <p>
          Die Koaxialleitung ist ein Zweileitersystem: Innenleiter (Radius <M>{String.raw`r_i`}</M>) und Außenleiter (Radius{" "}
          <M>{String.raw`r_a`}</M>) mit einem Dielektrikum dazwischen. Aus dem einfachen TEM-Feldbild folgen die Beläge{" "}
          <M>{String.raw`L', C', R', G'`}</M> direkt aus der Geometrie, und mit ihnen alles Weitere: Leitungswellenwiderstand,
          Ausbreitungskonstante, die optimalen Abmessungen für minimale Dämpfung oder maximale Spannungsfestigkeit – und im Zeitbereich
          das Hin- und Herlaufen eines Spannungssprunges zwischen Generator und Abschluss.
        </p>
      }
    >
      {/* ------------------------------------------------------------ 7.1 */}
      <Section id="7.1" title="Überblick">
        <Prose>
          <p>
            Koaxialleitungen werden vor allem zur <strong>Datenübertragung</strong> (bis zu einigen 100 MHz), in der{" "}
            <strong>Messtechnik</strong> (bis zu 60 GHz) und zur <strong>Leistungsübertragung</strong> (Speisung von Antennen bei kleinen
            Sendeanlagen) eingesetzt. Wie bei allen Zweileitersystemen ist die Grundwelle die <strong>TEM-Welle</strong>: Es gibt keine
            untere Grenzfrequenz – die Leitung überträgt bis hinunter zum Gleichstrom. Sehr wohl gibt es aber eine obere Grenzfrequenz, weil
            auch TE- und TM-Moden ausbreitungsfähig werden; diese Modendispersion ist unbedingt zu verhindern.
          </p>
        </Prose>
        <Note kind="merke">
          Zweileitersystem → TEM-Welle. Untere Grenzfrequenz = Gleichstrom. Obere Grenzfrequenz = Auftreten von TE- und TM-Moden
          (dispersiv, Verluste groß). Die Abmessungen sind standardisiert – das Datenblatt im Skriptum (S. 140/141) listet für jeden
          RG-Typ Impedanz, Kapazitätsbelag und die Durchmesser von Innenleiter und Dielektrikum; fast alle Typen haben 50 Ω oder 75 Ω.
        </Note>
      </Section>

      {/* ------------------------------------------------------------ 7.2 */}
      <Section id="7.2" title="Feldwellenwiderstand, Kapazitäts- & Induktivitätsbelag">
        <Sub id="7.2.1" title="Feldbild">
          <Prose>
            <p>
              Im Querschnitt zeigt das elektrische Feld radial vom Innen- zum Außenleiter, das magnetische Feld umläuft den Innenleiter auf
              konzentrischen Kreisen. Beide Felder haben jeweils nur eine Komponente:
            </p>
          </Prose>
          <Eq label="TEM-Feldbild (S. 142)" tex={String.raw`\vec E = E_r\,\vec e_r, \qquad \vec H = H_\varphi\,\vec e_\varphi`} />
          <Prose>
            <p>
              Ihre Stärke folgt aus dem Feld einer Linienladung <M>\tau</M> bzw. eines stromdurchflossenen Linienleiters – beide fallen mit{" "}
              <M>1/r</M> ab, das Feld ist also am Innenleiter am stärksten. Das Integral von <M>{String.raw`E_r`}</M> von{" "}
              <M>{String.raw`r_i`}</M> bis <M>{String.raw`r_a`}</M> ist die Spannung <M>U</M> zwischen den Leitern.
            </p>
          </Prose>
          <Eq label="Feld von Linienladung und Linienleiter (S. 149, S. 148)" tex={String.raw`\vec E = \frac{\tau}{2\pi\varepsilon}\,\frac{\vec e_r}{r}, \qquad H_\varphi = \frac{I}{2\pi r}`} />
          <VizCard
            title="TEM-Feld im Querschnitt"
            eqs={["S. 142", "S. 148", "S. 149", "7.4", "7.12"]}
            observe={[
              <>Die radialen E-Linien drängen sich am Innenleiter zusammen – ihre Dichte und die Farbe zeigen den Abfall mit <M>1/r</M>.</>,
              <>
                Verschiebe <M>{String.raw`r_i`}</M>: Die Fläche unter <M>{String.raw`E_r(r)`}</M> bleibt immer <M>U</M>, aber{" "}
                <M>{String.raw`E_\mathrm{max}`}</M> hat ein Minimum – das ist die Spannungsfestigkeit aus 7.3.2.
              </>,
              <>E und H kehren im Takt von <M>{String.raw`\mathrm{Re}\{\e^{\j\omega t}\}`}</M> gleichzeitig um (vorlaufende Welle, <M>{String.raw`U_v = Z_L I_v`}</M>).</>,
              <>
                <M>{String.raw`E_r/H_\varphi`}</M> hängt nicht von <M>{String.raw`r_i`}</M> ab, nur von <M>{String.raw`\varepsilon_r`}</M> – anders als{" "}
                <M>{String.raw`Z_L`}</M>.
              </>,
            ]}
          >
            <CoaxFieldPicture />
          </VizCard>
        </Sub>

        <Sub id="7.2.2" title="Leitungstheorie">
          <Prose>
            <p>
              Ein kurzes Leitungsstück <M>{String.raw`\dd z`}</M> wird durch die Beläge <M>{String.raw`R'\dd z`}</M> und{" "}
              <M>{String.raw`L'\dd z`}</M> in Längsrichtung sowie <M>{String.raw`G'\dd z`}</M> und <M>{String.raw`C'\dd z`}</M> quer
              ersetzt. Maschen- und Knotenregel liefern zwei gekoppelte Gleichungen für <M>U(z)</M> und <M>I(z)</M>:
            </p>
          </Prose>
          <Eq num="7.2" tex={String.raw`\frac{\partial}{\partial z}U(z) + Z'I(z) = 0,\qquad \frac{\partial}{\partial z}I(z) + Y'U(z) = 0 \qquad\text{mit}\quad Z' = R' + \j\omega L',\quad Y' = G' + \j\omega C'`} />
          <Eq label="Telegrafengleichungen (S. 145)" tex={String.raw`\frac{\partial^2}{\partial z^2}U(z) - Y'Z'U(z) = 0,\qquad \frac{\partial^2}{\partial z^2}I(z) - Y'Z'I(z) = 0`} />
          <Eq num="7.3" tex={String.raw`U(z) = U_v\e^{-\j k_z z} + U_r\e^{+\j k_z z},\qquad I(z) = I_v\e^{-\j k_z z} + I_r\e^{+\j k_z z}`} />
          <Eq num="7.4" tex={String.raw`U_v = Z_L I_v,\qquad U_r = -Z_L I_r`} />
          <Prose>
            <p>Der „wohl wichtigste Parameter einer Leitung“ ist der Leitungswellenwiderstand, die Ausbreitung beschreibt <M>{String.raw`k_z`}</M>:</p>
          </Prose>
          <Eq num="7.5" boxed tex={String.raw`Z_L = \sqrt{\frac{Z'}{Y'}} = \sqrt{\frac{R' + \j\omega L'}{G' + \j\omega C'}}`} />
          <Eq num="7.6" boxed tex={String.raw`\j k_z = \sqrt{Y'Z'} = \sqrt{(G' + \j\omega C')(R' + \j\omega L')}`} />
          <Prose>
            <p>
              Der Imaginärteil ist im Allgemeinen <em>nicht</em> proportional zur Frequenz – die Leitung ist dispersiv. Erfüllt sie aber die
              Heaviside-Bedingung, wird die Phasengeschwindigkeit wieder frequenzunabhängig („Heaviside – verzerrungsfrei“):
            </p>
          </Prose>
          <Eq num="7.7" boxed tex={String.raw`\frac{R'}{L'} = \frac{G'}{C'}`} />
          <Eq num="7.8" tex={String.raw`v = \frac{\omega}{k} = \frac{\omega}{\mathrm{Re}(k_z)} \approx \frac{1}{\sqrt{L'C'}}`} />
          <VizCard
            title="Dispersion und Heaviside-Bedingung"
            eqs={["7.5", "7.6", "7.7", "7.8"]}
            observe={[
              <>Ohne Ableitung (<M>{String.raw`G' = 0`}</M>) sinkt <M>v</M> unterhalb von <M>{String.raw`\omega L' = R'`}</M> stark ab: Frequenzanteile eines Signals laufen verschieden schnell.</>,
              <>Mit <M>{String.raw`G' = R'C'/L'`}</M> ist <M>{String.raw`v = 1/\sqrt{L'C'}`}</M> bei allen Frequenzen – und <M>{String.raw`Z_L`}</M> wird reell.</>,
              <>Vergrößere <M>{String.raw`R'`}</M>: Der dispersive Bereich wandert zu höheren Frequenzen.</>,
            ]}
          >
            <HeavisideLine />
          </VizCard>
          <Note kind="hinweis" title="Handschriftlich (S. 146)">
            In der Praxis gilt <M>{String.raw`G' \ll \omega C'`}</M> und <M>{String.raw`R' \ll \omega L'`}</M> – daher ist die Leitung auch
            ohne erfüllte Heaviside-Bedingung (näherungsweise) verzerrungsfrei. Im Diagramm: rechts der Linie <M>{String.raw`\omega L' = R'`}</M>.
          </Note>
        </Sub>

        <Sub id="7.2.3" title="Induktivitätsbelag">
          <Prose>
            <p>
              Die Induktivität ist der magnetische Fluss durch die Fläche <M>{String.raw`\mathcal A`}</M> zwischen Innen- und Außenleiter je
              Strom (<M>{String.raw`\Phi_v = LI`}</M>). Ohne <M>z</M>-Abhängigkeit wird daraus ein Integral über <M>r</M> mit dem Feld{" "}
              <M>{String.raw`H_\varphi = I/(2\pi r)`}</M>:
            </p>
          </Prose>
          <Eq num="7.9" tex={String.raw`L = \frac{1}{I}\int_{\mathcal A}\vec B\cdot\vec n_{\mathcal A}\,\dd\mathcal A`} />
          <Eq label="ohne z-Abhängigkeit (S. 148)" tex={String.raw`L' = \frac{\mu}{I}\int_{r_i}^{r_a} H_\varphi\,\dd r = \frac{\mu}{I}\int_{r_i}^{r_a}\frac{I}{2\pi r}\,\dd r`} />
          <Eq num="7.10" boxed tex={String.raw`L' = \frac{\mu}{2\pi}\ln\frac{r_a}{r_i}`} />
        </Sub>

        <Sub id="7.2.4" title="Kapazitätsbelag">
          <Prose>
            <p>
              Analog ist die Kapazität Ladung durch Spannung, und die Spannung ist das Linienintegral des Feldes einer Linienladung{" "}
              <M>{String.raw`\tau'`}</M>. Im verlustlosen Fall (<M>{String.raw`R' = 0,\ G' = 0`}</M>) folgt aus (7.5) mit (7.10) und (7.11) der
              Leitungswellenwiderstand – er hängt nur vom Verhältnis <M>{String.raw`r_a/r_i`}</M> und vom Dielektrikum ab.
            </p>
          </Prose>
          <Eq label="S. 149" tex={String.raw`C' = \frac{\tau'}{\int_C \vec E\cdot\vec e_r\,\dd r} = \frac{2\pi\varepsilon}{\int_{r_i}^{r_a}\frac{1}{r}\,\dd r}`} />
          <Eq num="7.11" boxed tex={String.raw`C' = \frac{2\pi\varepsilon}{\ln\frac{r_a}{r_i}}`} />
          <Eq num="7.12" boxed tex={String.raw`Z_{L,\mathrm{verlustlos}} = \frac{\eta}{2\pi}\ln\frac{r_a}{r_i}\qquad\text{mit}\quad \eta = \sqrt{\frac{\mu}{\varepsilon}}`} />
          <VizCard
            title="Beläge und Leitungswellenwiderstand aus der Geometrie"
            eqs={["7.8", "7.10", "7.11", "7.12", "S. 140/141"]}
            observe={[
              <>
                <M>{String.raw`Z_L`}</M> wächst nur logarithmisch mit <M>{String.raw`r_a/r_i`}</M>: Im Datenblatt hat RG-58 (50 Ω) das Verhältnis 3,3,
                RG-114 (185 Ω) schon rund 40.
              </>,
              <>Wähle ein Kabel aus dem Datenblatt: Mit dem aus <M>{String.raw`C'`}</M> zurückgerechneten <M>{String.raw`\varepsilon_r`}</M> trifft (7.12) die Datenblatt-Impedanz meist auf wenige Prozent.</>,
              <><M>{String.raw`v = 1/\sqrt{L'C'}`}</M> hängt nicht von der Geometrie ab, nur von <M>{String.raw`\varepsilon_r`}</M> – ziehe nur am Verhältnis und beobachte die Anzeige.</>,
            ]}
          >
            <LineConstants />
          </VizCard>
        </Sub>

        <Sub id="7.2.5" title="Widerstands- und Ableitungsbelag">
          <Prose>
            <p>
              Bei hohen Frequenzen fließt der Strom nur in einer dünnen Schicht der Dicke <M>d</M> (Eindringtiefe) an der Leiteroberfläche. Mit
              dem Oberflächenwiderstand <M>{String.raw`\mathbb R_\square`}</M> wirken Innen- und Außenleiter wie Streifen der Breite{" "}
              <M>{String.raw`2\pi r_i`}</M> bzw. <M>{String.raw`2\pi r_a`}</M>. Die Verluste im Dielektrikum beschreibt der effektive Verlustwinkel{" "}
              <M>{String.raw`\theta_\varepsilon`}</M> (unter Berücksichtigung eventueller Lufträume).
            </p>
          </Prose>
          <Eq label="Eindringtiefe und Oberflächenwiderstand (S. 150)" tex={String.raw`d = \sqrt{\frac{2}{\omega\,\mu_\mathrm{Leiter}\,\sigma}},\qquad \mathbb R_\square = \frac{1}{\sigma d} = \sqrt{\frac{\omega\,\mu_\mathrm{Leiter}}{2\sigma}}`} />
          <Eq num="7.13" boxed tex={String.raw`R' = \frac{R_\mathrm{innen} + R_\mathrm{aussen}}{l} \approx \sqrt{\frac{\omega\,\mu_\mathrm{Leiter}}{2\sigma}}\,\frac{1}{2\pi}\left(\frac{1}{r_i} + \frac{1}{r_a}\right)`} />
          <Eq num="7.14" boxed tex={String.raw`G' = \omega C'\tan\theta_\varepsilon = \omega\,\frac{2\pi\varepsilon}{\ln\frac{r_a}{r_i}}\,\tan\theta_\varepsilon`} />
          <Note kind="hinweis" title="Handschriftlich (S. 150)">
            Güte des Kondensators: <M>{String.raw`Q_c = \frac{\omega C}{G} = \frac{1}{\tan\theta}`}</M>.
          </Note>
        </Sub>
      </Section>

      {/* ------------------------------------------------------------ 7.3 */}
      <Section id="7.3" title="Dämpfung der Koaxialleitung">
        <Prose>
          <p>
            Der Realteil von <M>{String.raw`\j k_z = \gamma = \alpha + \j\beta`}</M> ist die Dämpfung. Sie zerfällt in einen Leiteranteil{" "}
            <M>{String.raw`\alpha_R`}</M> (aus <M>{String.raw`R'`}</M>) und einen dielektrischen Anteil <M>{String.raw`\alpha_G`}</M> (aus{" "}
            <M>{String.raw`G'`}</M>); der Faktor (3) ist praktisch 1. Weil <M>{String.raw`R' \propto \sqrt\omega`}</M> (7.13) und{" "}
            <M>{String.raw`G' \propto \omega`}</M> (7.14), überwiegen bei hohen Frequenzen (konstantes <M>{String.raw`\tan\theta_\varepsilon`}</M>) die dielektrischen Verluste.
          </p>
        </Prose>
        <Eq
          num="7.15"
          boxed
          tex={String.raw`\alpha = \alpha_R + \alpha_G = \Bigl(\underbrace{\frac{R'}{2\sqrt{L'/C'}}}_{(1)\,\approx\,\alpha_R} + \underbrace{\frac{G'\sqrt{L'/C'}}{2}}_{(2)\,\approx\,\alpha_G}\Bigr)\underbrace{\frac{1}{\cosh\frac{\delta_R - \delta_G}{2}}}_{(3)\,\approx\,1}\qquad \sinh\delta_R = \frac{R'}{\omega L'},\quad \sinh\delta_G = \frac{G'}{\omega C'}`}
        />
        <VizCard
          title="Leiter- und dielektrische Dämpfung über der Frequenz"
          eqs={["7.10", "7.11", "7.13", "7.14", "7.15"]}
          observe={[
            <>Doppelt logarithmisch: <M>{String.raw`\alpha_R`}</M> steigt mit Steigung ½ (<M>{String.raw`\propto\sqrt f`}</M>), <M>{String.raw`\alpha_G`}</M> mit Steigung 1 (<M>{String.raw`\propto f`}</M>).</>,
            <>Verkleinere <M>{String.raw`\tan\theta_\varepsilon`}</M>: Der Schnittpunkt der beiden Geraden wandert zu höheren Frequenzen.</>,
            <>Vergrößere <M>{String.raw`r_a`}</M> bei gleichem <M>{String.raw`Z_L`}</M>: nur <M>{String.raw`\alpha_R`}</M> sinkt (<M>{String.raw`\propto 1/r_a`}</M>), <M>{String.raw`\alpha_G`}</M> bleibt.</>,
          ]}
          caption={<>Voreinstellung: Prüfungsbeispiel BSP 13 aus dem Fragenkatalog (50 Ω, <M>{String.raw`r_a = 7{,}3\,\mathrm{mm}`}</M>, <M>{String.raw`\varepsilon_r = 2{,}35`}</M>, 8 GHz).</>}
        >
          <AttenuationFrequency />
        </VizCard>

        <Sub id="7.3.1" title="Koaxialleitung minimaler Dämpfung">
          <Prose>
            <p>
              Hält man den Außenradius <M>{String.raw`r_a`}</M> fest, hängt die Leiterdämpfung nur noch über{" "}
              <M>{String.raw`(1 + r_a/r_i)/\ln(r_a/r_i)`}</M> vom Radienverhältnis ab: Ein dünner Innenleiter hat großen Widerstand, ein dicker
              Innenleiter einen kleinen Leitungswellenwiderstand. Dazwischen liegt ein Minimum.
            </p>
          </Prose>
          <Eq label="S. 151, Abb. 7.4" tex={String.raw`\alpha_R \approx \frac{R'}{2\sqrt{L'/C'}} \;\propto\; \frac{1}{r_a}\,\frac{1 + \frac{r_a}{r_i}}{\ln\frac{r_a}{r_i}}`} />
          <Prose>
            <p>
              Das Minimum liegt bei <M>{String.raw`r_a/r_i = 3{,}6`}</M>; mit (7.12) gehört dazu der Leitungswellenwiderstand
            </p>
          </Prose>
          <Eq boxed label="S. 151" tex={String.raw`Z_{L,\text{min. Dämpfung}} = \frac{\eta_0}{2\pi\sqrt{\varepsilon_r}}\ln\frac{r_a}{r_i} = \frac{77\,\Omega}{\sqrt{\varepsilon_r}}`} />
          <Note kind="hinweis" title="Vorfaktor">
            Auf der Folie steht für <M>{String.raw`\alpha_R`}</M> der Vorfaktor <M>{String.raw`\mathbb R_\square/(\eta r_a)`}</M>. Setzt man (7.12) und (7.13) in{" "}
            <M>{String.raw`R'/(2\sqrt{L'/C'})`}</M> ein, erhält man <M>{String.raw`\mathbb R_\square/(2\eta r_a)`}</M>. Für die Lage des Minimums spielt der
            konstante Vorfaktor keine Rolle; die Simulation oben rechnet direkt mit <M>{String.raw`R'/(2\sqrt{L'/C'})`}</M>.
          </Note>
        </Sub>

        <Sub id="7.3.2" title="Koaxialleitung maximaler Spannungsfestigkeit">
          <Prose>
            <p>
              Die größte Feldstärke tritt an der Oberfläche des Innenleiters auf. Ist die Durchschlagfeldstärke <M>{String.raw`E_\mathrm{max}`}</M>{" "}
              des Dielektrikums gegeben, folgt daraus die maximal zulässige Spannung – wieder als Funktion von <M>{String.raw`r_a/r_i`}</M> bei
              festem <M>{String.raw`r_a`}</M>, und wieder mit einem Optimum.
            </p>
          </Prose>
          <Eq label="S. 153" tex={String.raw`E_\mathrm{max} = \frac{\tau}{2\pi\varepsilon}\,\frac{1}{r_i} = \frac{C'U}{2\pi\varepsilon}\,\frac{1}{r_i} = \frac{U}{r_i\ln\frac{r_a}{r_i}}`} />
          <Eq label="S. 153" tex={String.raw`U_\mathrm{max} = E_\mathrm{max}\,r_i\ln\frac{r_a}{r_i} = E_\mathrm{max}\,r_a\,\frac{\ln\frac{r_a}{r_i}}{\frac{r_a}{r_i}}`} />
          <Eq boxed label="S. 153" tex={String.raw`Z_{L,\text{max. Spannungsfest}} = \frac{60\,\Omega}{\sqrt{\varepsilon_r}}`} />
          <VizCard
            title="Optimale Abmessungen (Abb. 7.4)"
            eqs={["Abb. 7.4", "S. 151", "S. 153", "7.12"]}
            observe={[
              <>Klicke die drei Optima an und lies rechts unten <M>{String.raw`Z_L\sqrt{\varepsilon_r}`}</M> ab: 77 Ω, 60 Ω und (handschriftlich in Abb. 7.4) 30 Ω.</>,
              <>Das Minimum der Dämpfung ist sehr flach: zwischen etwa 2,5 und 5 ändert sich <M>{String.raw`\alpha_R`}</M> nur um höchstens etwa 6 %.</>,
              <>Ziehe in einem der Diagramme – alle vier zeigen dasselbe Verhältnis <M>{String.raw`r_a/r_i`}</M>.</>,
            ]}
            caption="Abb. 7.4: Dämpfung, transportierte Leistung und Leitungswellenwiderstand als Funktion des Querschnittsverhältnisses; ergänzt um die Spannungsfestigkeit aus 7.3.2."
          >
            <OptimumRatio />
          </VizCard>
        </Sub>
      </Section>

      {/* ------------------------------------------------------------ 7.4 */}
      <Section id="7.4" title="Betrachtung im Zeitbereich">
        <Prose>
          <p>
            An eine Leitung (Länge <M>l</M>, Leitungswellenwiderstand <M>{String.raw`Z_L`}</M>) wird zum Zeitpunkt <M>{String.raw`t = 0`}</M> über
            den Innenwiderstand <M>{String.raw`R_G`}</M> eine Spannung <M>{String.raw`U_G`}</M> gelegt; am Ende liegt der Abschluss{" "}
            <M>{String.raw`R_A`}</M> (Abb. 7.5). <M>\tau</M> ist die Laufzeit von <M>{String.raw`z = 0`}</M> bis <M>{String.raw`z = l`}</M>.
          </p>
        </Prose>
        <Eq
          label="Anfang, Ende, dazwischen"
          tex={String.raw`\begin{aligned}
U_G &= R_G I(0,t) + U(0,t) && (7.16)\\
U(l,t) &= R_A I(l,t) && (7.17)\\
U(z,t) &= Z_L I(z,t) && (7.18)
\end{aligned}`}
        />
        <Prose>
          <p>
            Im ersten Moment „sieht“ der Generator nur den Leitungswellenwiderstand – vom Abschluss weiß die Welle noch nichts. Es läuft ein
            Sprung der Höhe
          </p>
        </Prose>
        <Eq num="7.19" boxed tex={String.raw`U(0,0) = U_G\,\frac{Z_L}{R_G + Z_L}`} />
        <Prose>
          <p>
            los. Bei <M>{String.raw`z = l`}</M>, <M>{String.raw`t = \tau`}</M> müsste <M>{String.raw`R_A I(l,\tau) \overset{!}{=} Z_L I(l,\tau)`}</M>{" "}
            gelten (7.20) – möglich nur für <M>{String.raw`Z_L = R_A`}</M>. Sonst entsteht zusätzlich eine rücklaufende Welle:
          </p>
        </Prose>
        <Eq
          tex={String.raw`\begin{aligned}
U_v(l,\tau) + U_r(l,\tau) &= R_A\bigl(I_v(l,\tau) + I_r(l,\tau)\bigr) && (7.21)\\
U_v(l,\tau) = Z_L I_v(l,\tau),\quad U_r(l,\tau) &= -Z_L I_r(l,\tau) && (7.22)\\
U_r(l,\tau) &= U_v(l,\tau)\,\frac{R_A - Z_L}{R_A + Z_L} && (7.24)
\end{aligned}`}
        />
        <Eq num="7.25" boxed tex={String.raw`\rho_A = \frac{R_A - Z_L}{R_A + Z_L}`} />
        <Eq num="7.26" boxed tex={String.raw`\rho_G = \frac{R_G - Z_L}{R_G + Z_L}`} />
        <Prose>
          <p>
            Die rücklaufende Welle wird am Generator mit <M>{String.raw`\rho_G`}</M> erneut reflektiert und läuft als neuer hinlaufender Anteil
            los; so geht es bei jedem Umlauf weiter, bis sich der Gleichstromendwert einstellt:
          </p>
        </Prose>
        <Eq num="7.27" tex={String.raw`U_v(0,2\tau) = U_v(0,0) + U_r(l,\tau)\,\rho_G = U_v(0,t)\qquad\text{für } 2\tau \le t < 3\tau`} />
        <Eq num="7.28" boxed tex={String.raw`U(0,\infty) = U(l,\infty) = U_G\,\frac{R_A}{R_G + R_A}`} />
        <VizCard
          title="Ausbreitung eines Spannungssprunges entlang der Leitung (Abb. 7.7)"
          eqs={["7.19", "7.22", "7.24", "7.25", "7.26", "7.27"]}
          observe={[
            <>Folienbeispiel (<M>{String.raw`U_G = 10\,\mathrm V`}</M>, 300 Ω / 50 Ω / 300 Ω): Der erste Sprung hat 1,43 V; nach der Reflexion mit <M>{String.raw`\rho_A = 0{,}714`}</M> sind es am Ende 2,45 V – vergleiche die Momentaufnahmen aus Abb. 7.7.</>,
            <>Im Reflexionsdiagramm wird jede Teilwelle an <M>{String.raw`z = l`}</M> mit <M>{String.raw`\rho_A`}</M> und an <M>{String.raw`z = 0`}</M> mit <M>{String.raw`\rho_G`}</M> multipliziert.</>,
            <>Mit <M>{String.raw`R_A = Z_L`}</M> gibt es nur eine einzige Welle; im Leerlauf verdoppelt sich die Spannung am Ende, im Kurzschluss löscht sie sich aus.</>,
            <>Schalte auf den Strom: Am offenen Ende ist <M>I = 0</M>, weil der rücklaufende Strom (7.22) das Vorzeichen umkehrt.</>,
          ]}
        >
          <StepSpace />
        </VizCard>
        <VizCard
          title="Zeitverlauf an Anfang und Ende der Leitung (Abb. 7.6)"
          eqs={["7.19", "7.25", "7.26", "7.27", "7.28"]}
          observe={[
            <>Am Ende springt die Spannung nur zu den Zeiten τ, 3τ, 5τ, … – dazwischen ist sie konstant (Treppe aus Abb. 7.6).</>,
            <>Pro Umlauf (2τ) wird der noch fehlende Rest mit <M>{String.raw`\rho_A\rho_G`}</M> multipliziert: positiv → Treppe, negativ → Pendeln um den Endwert.</>,
            <>Der Endwert (7.28) ist der reine Spannungsteiler aus <M>{String.raw`R_G`}</M> und <M>{String.raw`R_A`}</M> – <M>{String.raw`Z_L`}</M> bestimmt nur, wie schnell er erreicht wird.</>,
          ]}
        >
          <StepTime />
        </VizCard>
        <Note kind="hinweis" title="Handschriftlich (S. 156)">
          Zum Reflexionsfaktor siehe auch Kapitel 4.1 (Grenzflächen) und Kapitel 11.6.
        </Note>

        <Questions
          items={[
            {
              q: "Geben Sie den Grundmodus des Koaxkabels an!",
              a: <>TEM – wie bei allen Zweileitersystemen; daher gibt es keine untere Grenzfrequenz (7.1).</>,
            },
            {
              q: "Skizzieren Sie die Feldbilder des TEM-Modus für E und H in einem Koaxialkabel!",
              a: <>E radial zwischen Innen- und Außenleiter, H auf konzentrischen Kreisen um den Innenleiter; beide nehmen mit 1/r ab (siehe erstes Diagramm, S. 142).</>,
            },
            {
              q: "Wie kann man die Dämpfung eines Koax-Kabels verbessern, ohne das Material oder den Wellenwiderstand zu ändern?",
              a: (
                <>
                  Bei gleichem <M>{String.raw`Z_L`}</M> ist <M>{String.raw`r_a/r_i`}</M> fest (7.12). Nach S. 151 gilt{" "}
                  <M>{String.raw`\alpha_R \propto \frac{1}{r_a}\frac{1 + r_a/r_i}{\ln r_a/r_i}`}</M> – den ganzen Querschnitt vergrößern senkt die
                  Leiterdämpfung (im Dämpfungsdiagramm am <M>{String.raw`r_a`}</M>-Regler ausprobieren).
                </>
              ),
            },
            {
              q: (
                <>
                  BSP 12: Bestimmen Sie <M>{String.raw`r_i`}</M> für <M>{String.raw`Z_L = 60\,\Omega`}</M>, <M>{String.raw`r_a = 8{,}5\,\mathrm{mm}`}</M>, Luft (
                  <M>{String.raw`\varepsilon_r = 1`}</M>).
                </>
              ),
              a: (
                <>
                  Aus (7.12): <M>{String.raw`r_i = r_a\,\e^{-2\pi Z_L/\eta_0}`}</M> = {fmt(bsp12ri, 3)} mm.
                </>
              ),
            },
            {
              q: (
                <>
                  BSP 13: <M>{String.raw`Z_L = 50\,\Omega`}</M>, <M>{String.raw`r_a = 7{,}3\,\mathrm{mm}`}</M>, <M>{String.raw`\varepsilon_r = 2{,}35`}</M>. Gesucht{" "}
                  <M>{String.raw`r_i`}</M> sowie <M>{String.raw`\alpha_R`}</M> (<M>{String.raw`\sigma = 5{,}7\cdot10^7\,\mathrm{S/m}`}</M>, 8 GHz) und{" "}
                  <M>{String.raw`\alpha_G`}</M> (<M>{String.raw`\tan\theta_\varepsilon = 0{,}001`}</M>) in dB/m.
                </>
              ),
              a: (
                <>
                  <M>{String.raw`r_i`}</M> = {fmt(bsp13ri, 3)} mm (aus 7.12); mit (7.13), (7.14) und (7.15):{" "}
                  <M>{String.raw`\alpha_R`}</M> ≈ {fmt(npToDb(bsp13.alphaR), 3)} dB/m, <M>{String.raw`\alpha_G`}</M> ≈ {fmt(npToDb(bsp13.alphaG), 3)} dB/m.
                </>
              ),
            },
          ]}
        />
      </Section>
    </ChapterShell>
  );
}
