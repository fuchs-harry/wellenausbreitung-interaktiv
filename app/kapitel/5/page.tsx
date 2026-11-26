import type { Metadata } from "next";
import { ChapterShell, Note, Prose, Questions, Section, Sub, VizCard } from "@/components/course/Course";
import { Eq, M } from "@/components/math/Tex";
import { chapter } from "@/lib/chapters";
import { RegimeMap } from "@/components/chapters/k5/RegimeMap";
import { PropagationConstant } from "@/components/chapters/k5/PropagationConstant";
import { SurfaceWaveField } from "@/components/chapters/k5/SurfaceWaveField";
import { Drehfeld } from "@/components/chapters/k5/Drehfeld";
import { CurrentIntegral } from "@/components/chapters/k5/CurrentIntegral";
import { SkinDepthPlot } from "@/components/chapters/k5/SkinDepthPlot";
import { WireResistance } from "@/components/chapters/k5/WireResistance";

export const metadata: Metadata = { title: `Kapitel 5 · ${chapter(5).title}` };

const toc = [
  { id: "5.1", title: "Die Lösung der Wellengleichung" },
  { id: "5.2", title: "Feldbilder" },
  { id: "5.3", title: "Wellenwiderstände und Leistungsumsatz" },
  { id: "5.3.1", title: "Der Feldwellenwiderstand" },
  { id: "5.3.2", title: "Der Leitungswellenwiderstand" },
  { id: "5.3.3", title: "Power Loss Method" },
  { id: "5.3.4", title: "Der Oberflächenwiderstand" },
  { id: "5.3.5", title: "Der Skin-Effekt" },
];

export default function Page() {
  return (
    <ChapterShell
      n={5}
      toc={toc}
      intro={
        <p>
          Eine Welle, die an der Grenzfläche zwischen Luft (Quasidielektrikum) und Erdboden (Quasileiter) entlangläuft und in beide
          Richtungen von der Grenzfläche weg abklingt – <em>keine</em> Freiraumausbreitung. Ziele des Kapitels (S. 53): die{" "}
          <strong>Langwellenausbreitung entlang dem Erdboden</strong> verstehen und die <strong>Verlustberechnung in Wellenleitern aller
          Art</strong> vorbereiten („Power Loss Method“). (Die Harms-Goubau-Leitung ist praktisch nicht üblich.)
        </p>
      }
    >
      {/* ------------------------------------------------------------ 5.1 */}
      <Section id="5.1" title="Die Lösung der Wellengleichung">
        <Prose>
          <p>
            Zwei Halbräume mit gemeinsamer Grenzfläche <M>{String.raw`x = 0`}</M>: unten (<M>{String.raw`x > 0`}</M>, die <M>x</M>-Achse zeigt nach unten)
            der <strong>Quasileiter</strong> 1, oben (<M>{String.raw`x < 0`}</M>) das <strong>Quasidielektrikum</strong> 2; die Welle läuft in{" "}
            <M>z</M>-Richtung, in <M>y</M> ist alles konstant (<M>{String.raw`\partial/\partial y \equiv 0`}</M>). Die Verluste stecken in der komplexen
            Dielektrizitätskonstante <M>{String.raw`\delta_i`}</M>; der Verlustfaktor <M>{String.raw`s_i`}</M> entscheidet, welches Medium sich wie ein
            Leiter und welches sich wie ein Dielektrikum verhält.
          </p>
        </Prose>
        <Eq
          boxed
          label="Komplexe Dielektrizitätskonstante und Verlustfaktor (S. 53, S. 56)"
          tex={String.raw`\delta_i = \varepsilon_i(1 - \j s_i),\qquad s_1 = \frac{\sigma_1}{\omega\varepsilon_1} \gg 1\ \text{(Quasileiter)},\qquad s_2 = \frac{\sigma_2}{\omega\varepsilon_2} \ll 1\ \text{(Quasidielektrikum)}`}
        />
        <VizCard
          title="Quasileiter oder Quasidielektrikum? Der Verlustfaktor s über der Frequenz"
          eqs={["S. 53", "S. 56"]}
          observe={[
            "s fällt mit 1/f: Dasselbe Material ist bei tiefen Frequenzen ein Quasileiter und bei hohen ein Quasidielektrikum.",
            "Trockener Erdboden (σ = 1,5 mS/m, εr = 7) erreicht s = 1 bei etwa 3,9 MHz – nur bei Lang- und Mittelwelle ist er ein Quasileiter. Genau dort funktioniert die Oberflächenwelle.",
            "Kupfer bleibt bei allen technisch genutzten Frequenzen ein extremer Quasileiter (s ≈ 10⁸ selbst bei 10 GHz).",
          ]}
        >
          <RegimeMap />
        </VizCard>

        <Prose>
          <p>
            <strong>Wir suchen TM-Wellen.</strong> Angesetzt wird nur die <M>z</M>-Komponente des E-Feldes, in jedem Medium als eine an der
            Grenzfläche „angeheftete“ Welle (die Terme mit <M>{String.raw`\e^{-\j k_{xi}x}`}</M> sind laut Folie unnötig). Die Wellengleichung muss
            in beiden Medien erfüllt sein, und <M>{String.raw`k_z`}</M> ist in beiden Medien gleich.
          </p>
        </Prose>
        <Eq
          num="5.1"
          tex={String.raw`\begin{aligned}
E_{z1} &= A_1\,\e^{\j k_{x1}x}\,\e^{-\j k_z z},\qquad E_{z2} = A_2\,\e^{\j k_{x2}x}\,\e^{-\j k_z z}\\
&\frac{\partial^2}{\partial x^2}E_{zi} + \frac{\partial^2}{\partial z^2}E_{zi} + \omega^2\delta_i\mu_i E_{zi} = 0
\quad\Rightarrow\quad k_{xi}^2 + k_z^2 = \omega^2\delta_i\mu_i
\end{aligned}`}
        />
        <Prose>
          <p>
            Die <strong>modalen Lösungen</strong> (Formel (2.37)) liefern mit <M>{String.raw`H_{zi} = 0`}</M> (TM) und{" "}
            <M>{String.raw`\partial/\partial y \equiv 0`}</M> nur noch <M>{String.raw`E_{zi}, E_{xi}, H_{yi}`}</M> – die gesuchte TM-Welle, die
            Zenneck-Welle:
          </p>
        </Prose>
        <Eq
          num="5.2"
          tex={String.raw`\kappa_i^2 = \omega^2\delta_i\mu_i - k_z^2 = k_{xi}^2,\qquad
E_{xi} = A_i\frac{k_z}{k_{xi}}\,\e^{\j k_{xi}x}\e^{-\j k_z z},\qquad
H_{yi} = A_i\frac{\omega\delta_i}{k_{xi}}\,\e^{\j k_{xi}x}\e^{-\j k_z z},\qquad E_{yi} = H_{xi} = 0`}
        />
        <Prose>
          <p>
            An der Grenzfläche gibt <M>{String.raw`E_\mathrm{tang}`}</M> sofort <M>{String.raw`A_1 = A_2`}</M>, <M>{String.raw`H_\mathrm{tang}`}</M>{" "}
            die Bedingung <M>{String.raw`\delta_1/k_{x1} = \delta_2/k_{x2}`}</M> (<M>{String.raw`D_\mathrm{norm}`}</M> bringt keine neue Information,{" "}
            <M>{String.raw`B_\mathrm{norm}`}</M> ist erfüllt, weil <M>{String.raw`H_x = 0`}</M>). Zusammen mit (5.1) folgen nach „some Algebra“ die
            drei Wellenzahlen; mit <M>{String.raw`\mu_1 = \mu_2 = \mu_0`}</M>:
          </p>
        </Prose>
        <Eq
          num="5.3"
          boxed
          tex={String.raw`\begin{aligned}
&\frac{\delta_1}{k_{x1}} = \frac{\delta_2}{k_{x2}},\qquad
k_{x1}^2 = \omega^2\mu_0\frac{\delta_1^2}{\delta_1+\delta_2},\qquad
k_{x2}^2 = \omega^2\mu_0\frac{\delta_2^2}{\delta_1+\delta_2}\\
&k_z^2 = \omega^2\mu_0\frac{\delta_1\delta_2}{\delta_1+\delta_2} = \omega^2\mu_0\varepsilon_2\frac{(1-\j s_2)(1-\j s_1)}{1-\j s_1+(1-\j s_2)\frac{\varepsilon_2}{\varepsilon_1}}
\end{aligned}`}
        />
        <Prose>
          <p>
            Für <M>{String.raw`s_1 \gg 1`}</M> und <M>{String.raw`s_2 \ll 1`}</M> vereinfacht sich das stark: <M>{String.raw`k_z`}</M> ist fast die
            Wellenzahl der TEM-Welle im Medium 2, der kleine Imaginärteil ist die Dämpfung. Sie ist umgekehrt proportional zu{" "}
            <M>{String.raw`s_1`}</M> – je besser der Boden leitet, desto weniger dämpft er.
          </p>
        </Prose>
        <Eq
          label="Näherungen (S. 56)"
          tex={String.raw`\begin{aligned}
&k_{E2} = \omega\sqrt{\varepsilon_2\mu_0},\qquad k_z \approx k_{E2}\Big(1 - \j\frac{1}{2s_1}\frac{\varepsilon_2}{\varepsilon_1}\Big),\qquad k_z = \beta - \j\alpha\\
&\alpha \approx k_{E2}\frac{1}{2s_1}\frac{\varepsilon_2}{\varepsilon_1} = k_{E2}\Big(\frac{\mathbb{R}_1}{\mathbb{R}_2}\Big)^2 = \frac{\beta}{2}\frac{1}{s_1}\frac{\varepsilon_2}{\varepsilon_1},\qquad
\beta \approx k_{E2} = \omega\sqrt{\varepsilon_2\mu_0}
\end{aligned}`}
        />
        <Eq num="5.4" tex={String.raw`k_{x1} \approx \sqrt{\frac{\omega\mu_0\sigma_1}{2}}\,(-1+\j)\qquad\text{(starke Dämpfung im Quasileiter)}`} />
        <Eq
          num="5.5"
          tex={String.raw`k_{x2} \approx \omega\varepsilon_2\sqrt{\frac{\omega\mu_0}{2\sigma_1}}\,(1-\j) = \omega\varepsilon_2\eta_1,\qquad \frac{k_{x2}}{k_{x1}} \approx -\frac{\omega\varepsilon_2}{\sigma_1}\qquad\text{(wenig Dämpfung im Quasidielektrikum)}`}
        />
        <VizCard
          title="Dämpfung der Oberflächenwelle: exakt aus (5.3) und genähert"
          eqs={["5.3", "S. 56", "S. 58"]}
          observe={[
            "Solange s₁ ≫ 1 ist, liegen exakte Lösung und Näherung übereinander, und α wächst mit f² (zwei Dekaden pro Frequenzdekade) – deshalb Langwelle.",
            "Rechts der Linie s₁ = 1 ist der Boden kein Quasileiter mehr: die Näherung steigt weiter, die exakte Dämpfung nicht.",
            "β/k_E2 bleibt fast genau 1 und Z_W2 fast genau η_E2 ≈ 377 Ω – die Welle in Luft sieht beinahe wie eine TEM-Welle im Medium 2 aus.",
            "Erhöhe σ₁: α sinkt umgekehrt proportional zu σ₁ – ein besser leitender Boden dämpft weniger.",
          ]}
        >
          <PropagationConstant />
        </VizCard>
        <Note kind="merke">
          <p>
            Dämpfung durch den <strong>Quasileiter</strong> dominiert, Wellenlänge durch das <strong>Quasidielektrikum</strong> dominiert (S. 56).
            Mit <M>{String.raw`\mathbb{R}_1 = 1/(\sigma_1 d_1)`}</M> aus (5.11) ist <M>{String.raw`\alpha \approx k_{E2}(\mathbb{R}_1/\mathbb{R}_2)^2`}</M>:
            Die Dämpfung wird vom Verhältnis der Realteile der Mediumswiderstände bestimmt.
          </p>
        </Note>
        <Note kind="hinweis" title="Vorzeichen in (5.5) – nachrechnen!">
          <p>
            Setzt man (5.4) und <M>{String.raw`\delta_1 \approx -\j\sigma_1/\omega`}</M> (S. 61) in die Randbedingung{" "}
            <M>{String.raw`\delta_1/k_{x1} = \delta_2/k_{x2}`}</M> ein, hat <M>{String.raw`k_{x2}`}</M> denselben Betrag wie in (5.5), aber die Phase von{" "}
            <M>{String.raw`-(1+\j)`}</M> statt <M>{String.raw`(1-\j)`}</M>. Nur damit ist <M>{String.raw`H_y`}</M> bei <M>{String.raw`x=0`}</M> stetig und{" "}
            <M>{String.raw`\Re\{T_x\}`}</M> in beiden Medien gleich und positiv (Leistung strömt in den Boden). Dasselbe betrifft den Faktor{" "}
            <M>{String.raw`1/(1-\j)`}</M> im Ausdruck für <M>{String.raw`E_{x2}`}</M> auf S. 57. Die Abbildungen rechnen daher direkt mit (5.3).
          </p>
        </Note>
        <Note kind="pruefung" title="Warum nur TM? (Übung 8)">
          <p>
            Setzt man auf der Halbraumleitung TE-Wellen an (<M>{String.raw`H_{z,1} = A_1\e^{-\j k_{x,1}x}\e^{-\j k_z z}`}</M>,{" "}
            <M>{String.raw`H_{z,2} = A_2\e^{+\j k_{x,2}x}\e^{-\j k_z z}`}</M>), verlangen die Randbedingungen <M>{String.raw`k_{x,1} = -k_{x,2}`}</M> und damit
            aus den Separationsbedingungen <M>{String.raw`\delta_1 = \delta_2`}</M> – es gibt also keine Grenzfläche. Eine TE-Oberflächenwelle existiert
            nicht.
          </p>
        </Note>
      </Section>

      {/* ------------------------------------------------------------ 5.2 */}
      <Section id="5.2" title="Feldbilder">
        <Prose>
          <p>
            Setzt man die Näherungen in (5.2) ein, sieht man das Größenverhältnis der Komponenten: Im Quasileiter ist die Längskomponente{" "}
            <M>{String.raw`E_{z1}`}</M> viel größer als <M>{String.raw`E_{x1}`}</M>, in Luft ist es umgekehrt. <M>{String.raw`E_z`}</M> ist an der Grenzfläche
            stetig. Weil die Komponenten außerdem gegeneinander phasenverschoben sind, beschreibt der Feldvektor an jedem Ort eine Ellipse –{" "}
            <strong>elliptische Drehfelder</strong>.
          </p>
        </Prose>
        <Eq
          label="Feldkomponenten (S. 57)"
          tex={String.raw`\begin{aligned}
&E_{x1} = k_{E2}\,d_1\frac{1 - \frac{\j\varepsilon_2}{2s_1\varepsilon_1}}{-1+\j}\,A_1\e^{\j k_{x1}x}\e^{-\j k_z z},\qquad
E_{x1} = -E_{z1}\sqrt{\frac{\omega\varepsilon_2}{2\sigma_1}}\,(1+\j),\qquad E_{x2} = \frac{k_z}{k_{x2}}E_{z2}\ \ \text{(aus (5.2))}\\
&E_{z2} = E_{z1},\qquad |E_{z2}| \ll |E_{x2}|,\qquad |E_{z1}| \gg |E_{x1}|,\qquad d_1 = \sqrt{\frac{2}{\omega\mu_0\sigma_1}}\ \ \text{(Eindringtiefe, (3.21))}
\end{aligned}`}
        />
        <VizCard
          title="Feldbild der Oberflächenwelle (Momentanwert)"
          eqs={["5.1", "5.2", "5.3"]}
          observe={[
            "In Luft stehen die E-Pfeile fast senkrecht (E_x2 ≫ E_z2), im Boden fast waagrecht (E_z1 ≫ E_x1) – wie in der Skizze auf S. 57.",
            "Unter der Grenzfläche klingt das Feld innerhalb weniger d₁ ab (starke Dämpfung im Quasileiter), darüber erst nach Wellenlängen (wenig Dämpfung im Quasidielektrikum). Beachte: der Tiefenmaßstab unten ist stark gestreckt.",
            "Zwischen zwei Nulldurchgängen von h_y liegt λ/2; die E-Feldlinien schließen sich über den Boden.",
            "Erhöhe σ₁: die Abklinghöhe in Luft wird riesig – ohne Verluste keine Führung.",
          ]}
          caption="Pfeilrichtung = Richtung von e(x, z, t); in Luft sind x und z gleich skaliert, im Quasileiter ist x in Einheiten von d₁ aufgetragen. εr1 = 7 (trockener Erdboden), Medium 2 = Luft."
        >
          <SurfaceWaveField />
        </VizCard>
        <Prose>
          <p>
            Die Ellipse in Luft ist schmal, aber ihre große Achse ist nach vorn geneigt: die <strong>Neigung der Welle zum Quasileiter</strong>. Der
            zeitgemittelte Poyntingvektor <M>{String.raw`\Re\{\vec T\}`}</M> zeigt dadurch schräg in den Boden – neben der transportierten Leistung{" "}
            <M>{String.raw`T_z`}</M> gibt es eine Verlustleistung <M>{String.raw`T_x`}</M>, die der Boden aufnimmt (siehe 5.3.2). Ohne Verluste gäbe
            es diese Neigung nicht – und auch keine Führung.
          </p>
        </Prose>
        <VizCard
          title="Elliptische Drehfelder knapp über und unter der Grenzfläche"
          eqs={["5.2", "5.3", "S. 60a"]}
          observe={[
            "Medium 2: e(t) läuft auf einer schmalen Ellipse, deren große Achse nach vorn (in +z) gekippt ist.",
            "Medium 1: die Ellipse liegt fast waagrecht – im Boden fließt der Strom in z-Richtung.",
            "In Luft ist der grüne Pfeil Re{T} leicht in den Boden geneigt: Re{T_x} > 0 ist die Verlustleistung, Re{T_z} die transportierte Leistung. Im Boden zeigt er fast senkrecht nach unten – dort wird die Leistung nur noch aufgenommen.",
            "Erhöhe σ₁: Ellipse, Neigung und Re{T_x}/Re{T_z} schrumpfen gegen null.",
          ]}
          caption="x zeigt wie auf S. 53 nach unten (in den Boden), z ist die Ausbreitungsrichtung. εr1 = 7, Medium 2 = Luft."
        >
          <Drehfeld />
        </VizCard>
      </Section>

      {/* ------------------------------------------------------------ 5.3 */}
      <Section id="5.3" title="Wellenwiderstände und Leistungsumsatz">
        <Sub id="5.3.1" title="Der Feldwellenwiderstand">
          <Prose>
            <p>
              Der Feldwellenwiderstand ist das Verhältnis der transversalen Feldhauptkomponenten. Setzt man (5.2) ein, kürzen sich Amplitude und
              Ortsabhängigkeit; übrig bleibt <M>{String.raw`k_z/(\omega\delta_i)`}</M>. In Luft ist er näherungsweise gleich dem Mediumswellenwiderstand
              des Quasidielektrikums – die Werte zeigt die Abbildung zur Dämpfung oben.
            </p>
          </Prose>
          <Eq
            label="Feldwellenwiderstand (S. 58)"
            tex={String.raw`\begin{aligned}
&Z_W = \frac{E_x}{H_y},\qquad Z_{W2,\mathrm{TM}} = \frac{k_z}{\omega\delta_2} = \frac{k_{E2}\big(1-\j\frac{1}{2s_1}\frac{\varepsilon_2}{\varepsilon_1}\big)}{\omega\varepsilon_2(1-\j s_2)} \approx \eta_{E2}\Big(1+\j\frac{s_2}{2}\Big),\qquad Z_{W1,\mathrm{TM}} = \frac{k_z}{\omega\delta_1}\\
&\text{vergl. } Z_{W1,\mathrm{TE}} = \frac{\omega\mu}{k_z}:\qquad Z_{W,\mathrm{TM}}\cdot Z_{W,\mathrm{TE}} = \frac{\mu}{\delta} = \Big(\sqrt{\frac{\mu}{\delta}}\Big)^2 = \eta^2
\end{aligned}`}
          />
        </Sub>

        <Sub id="5.3.2" title="Der Leitungswellenwiderstand">
          <Prose>
            <p>
              Man denkt sich aus dem Quasileiter einen Streifen der Breite <M>b</M> und der Länge <M>{String.raw`\dd z`}</M> herausgeschnitten
              (Abb. 5.3) und berechnet die Leistung auf zwei Wegen. <strong>(I)</strong> über Strom und Widerstand – <M>P</M> ist dabei eine
              Scheinleistung:
            </p>
          </Prose>
          <Eq
            num="5.7"
            tex={String.raw`\dd P = \frac12 I_z^*\,\dd U_z,\qquad \dd U_z = I_z\,\dd Z\qquad\Rightarrow\qquad \dd P = \frac12 I_z^* I_z\,\dd Z = \frac12|I_z|^2\,\dd Z\quad\text{(I)}`}
          />
          <Prose>
            <p>
              Der Strom in <M>z</M>-Richtung ist das Integral der Stromdichte <M>{String.raw`\vec S_1 = \sigma_1\vec E_1`}</M> über den Querschnitt. Das
              Integral bis <M>{String.raw`x\to\infty`}</M> wird als Grenzwert verstanden (Handnotiz zu (5.6)):
            </p>
          </Prose>
          <Eq
            num="5.6"
            tex={String.raw`I_z = \int_\Sigma \vec S_1\cdot\dd\vec F = \sigma_1\int_{x=0}^{\infty}\int_{y=0}^{b}E_{z1}\,\dd x\,\dd y = \sigma_1 A_1 b\,\e^{-\j k_z z}\int_{x=0}^{\infty}\e^{\j k_{x1}x}\dd x = \j\frac{\sigma_1 A_1 b}{k_{x1}}\e^{-\j k_z z}`}
          />
          <Eq
            label="Grenzwert (Handnotiz zu (5.6))"
            tex={String.raw`\lim_{\varepsilon\to0+}\int_{x=0}^{\infty}\e^{(-\varepsilon+\j k_{x1})x}\dd x = \lim_{\substack{\varepsilon\to0+\\B\to\infty}}\left.\frac{\e^{(-\varepsilon+\j k_{x1})x}}{-\varepsilon+\j k_{x1}}\right|_{x=0}^{B} = -\frac{1}{\j k_{x1}} = \j\frac{1}{k_{x1}}`}
          />
          <VizCard
            title="Stromdichte im Quasileiter und das Stromintegral (5.6)"
            eqs={["5.4", "5.6", "S. 59b"]}
            observe={[
              "Die Stromdichte klingt mit e^(−x/d₁) ab, und ihre Phase dreht sich mit der Tiefe – eine stark gedämpfte, in den Leiter hineinlaufende Welle.",
              "Das Teilintegral bis X läuft auf einer Spirale gegen j/k_x1, den Grenzwert der Handnotiz. Bis X = d₁ sind es schon 86 % des Betrags, ab etwa 3d₁ ändert sich fast nichts mehr.",
              "Der Gesamtstrom I_z ist gegenüber E_z(x = 0) um 45° phasenverschoben – passend zu η₁ ∝ (1 + j) unten: dZ hat gleich großen Real- und Imaginärteil.",
            ]}
            caption="Tiefe in Einheiten von d₁, k_x1 nach (5.4). Das Integral ist auf σ₁A₁b normiert."
          >
            <CurrentIntegral />
          </VizCard>
          <Prose>
            <p>
              <strong>(II)</strong> über den Poyntingvektor: An der Grenzfläche ist <M>{String.raw`T_x`}</M> die in den Quasileiter strömende
              Verlustleistung, <M>{String.raw`T_z`}</M> die transportierte Leistung. Gleichsetzen von (II) und (I) liefert den Widerstand des
              Streifens – ein Medienanteil mal ein Geometrieanteil.
            </p>
          </Prose>
          <Eq
            label="Leistung über den Poyntingvektor (S. 60a)"
            tex={String.raw`\begin{aligned}
&\vec T = \frac12\vec E\times\vec H^* = \frac12\begin{bmatrix}-E_zH_y^*\\0\\E_xH_y^*\end{bmatrix},\qquad
T_{x0} = \frac12\big(-E_{z0}H_{y0}^*\big) = -\frac12\frac{\omega\delta_1^*}{k_{x1}^*}|A_1|^2\e^{-\j(k_z-k_z^*)z},\qquad \dd P = T_{x0}\,b\,\dd z\quad\text{(II)}\\
&\text{(II)} = \text{(I)}:\qquad \dd Z = -\frac{\omega\,\delta_1^*\,k_{x1}}{\sigma_1^2}\,\frac{\dd z}{b}
\end{aligned}`}
          />
          <Eq
            boxed
            label="Leitungswellenwiderstand des Streifens (S. 60b)"
            tex={String.raw`-\frac{\omega\,\delta_1^*\,k_{x1}}{\sigma_1^2} \approx \eta_{E1}\frac{1}{\sqrt{2s_1}}(1+\j) = \eta_1,\qquad \eta_{E1} = \sqrt{\frac{\mu_0}{\varepsilon_1}}\qquad\Rightarrow\qquad \dd Z_L \approx \eta_1\frac{\dd z}{b}\quad(\text{Medium}\cdot\text{Geometrie})`}
          />
        </Sub>

        <Sub id="5.3.3" title="Power Loss Method">
          <Prose>
            <p>
              Der Realteil von <M>{String.raw`\dd Z`}</M> ist ein Wirkwiderstand. Mit dem Strom <M>{String.raw`I_z = -bH_{y1}(0)`}</M> aus (5.2) und (5.6)
              lässt sich die Wirkleistung, die pro Länge im Leiter verloren geht, allein aus dem tangentialen H-Feld an der Oberfläche berechnen.
              Das ist der Kern der Verlustberechnung für alle späteren Wellenleiter.
            </p>
          </Prose>
          <Eq num="5.8" tex={String.raw`\dd Z = \dd\mathbb{R} + \j\,\dd\mathbb{X},\qquad \dd\mathbb{R} = \frac{\dd z}{b}\mathbb{R}_1,\qquad \dd\mathbb{X} = \frac{\dd z}{b}\mathbb{X}_1,\qquad \dd P_W = T_W\,b\,\dd z = \frac12|I_z|^2\dd\mathbb{R},\qquad I_z = -b\,H_{y1}(0)`} />
          <Note kind="merke">
            <p>
              Kennt man das tangentiale <M>H</M>-Feld an der Oberfläche des Quasileiters, dann kann man den Strom in Ausbreitungsrichtung
              berechnen. Umgekehrt lässt sich aus der Kenntnis des Stromes das tangentiale <M>H</M>-Feld ermitteln (S. 61).
            </p>
          </Note>
          <Eq num="5.9" tex={String.raw`\dd P_W = \frac12|H_{y1}(0)|^2\,b\,\mathbb{R}_1\,\dd z\qquad\text{bzw.}\qquad \frac{\dd P_W}{\dd z} = \frac12|H_{y1}(0)|^2\,b\,\mathbb{R}_1\quad\text{(Verlustleistung pro Länge)}`} />
          <Eq num="5.10" boxed tex={String.raw`p = \frac1b\frac{\dd P_W}{\dd z} = \frac12|H_\mathrm{tang}(0)|^2\,\mathbb{R}_1\qquad\text{(Verlustleistung pro Fläche } b\,\dd z)`} />
        </Sub>

        <Sub id="5.3.4" title="Der Oberflächenwiderstand">
          <Prose>
            <p>
              <M>{String.raw`\mathbb{R}_1`}</M> ist der Realteil des Mediumswiderstandes. Er ist genau der Widerstand einer Schicht der Dicke{" "}
              <M>{String.raw`d_1`}</M>: Ein Streifen der Länge <M>l</M> und Breite <M>b</M> mit Querschnitt <M>{String.raw`A = d_1 b`}</M> hat{" "}
              <M>{String.raw`R = l/(\sigma_1 A) = \mathbb{R}_\square\, l/b`}</M>. Weil <M>{String.raw`d_1`}</M> mit wachsender Frequenz schrumpft, steigt{" "}
              <M>{String.raw`\mathbb{R}_\square`}</M>.
            </p>
          </Prose>
          <Eq num="5.11" boxed tex={String.raw`\mathbb{R}_1 = \frac{1}{\sigma_1 d_1} = \mathbb{R}_\square\ \ (\text{lies: R square}),\qquad d_1 = \sqrt{\frac{2}{\omega\mu_1\sigma_1}}`} />
          <VizCard
            title="Eindringtiefe d₁ über der Frequenz"
            eqs={["S. 57", "5.11"]}
            observe={[
              "Alle Kurven fallen mit 1/√f: zwei Frequenzdekaden ergeben eine Dekade in d₁.",
              "Kupfer: etwa 6 µm bei 100 MHz und 0,9 µm bei 5 GHz – die Abschätzung von der Folie (schwarze Punkte).",
              "Trockener Erdboden: bei Langwelle einige zehn Meter. Oberhalb von etwa 3,9 MHz ist er kein Quasileiter mehr – die Kurve endet dort.",
            ]}
          >
            <SkinDepthPlot />
          </VizCard>
          <Note kind="hinweis" title="Handschriftlich auf S. 62">
            <p>„Warum ist ℝ komplex???“ – Der Mediumswiderstand des Quasileiters <M>{String.raw`\eta_1 \approx \eta_{E1}(1+\j)/\sqrt{2s_1}`}</M> hat gleich große Real- und Imaginärteile; <M>{String.raw`\mathbb{R}_1`}</M> ist sein Realteil.</p>
          </Note>
        </Sub>

        <Sub id="5.3.5" title="Der Skin-Effekt">
          <Prose>
            <p>
              Der Strom drängt sich bei hohen Frequenzen in einer Schicht der Dicke <M>{String.raw`d_1`}</M> unter der Oberfläche zusammen. Für einen
              Streifen und für einen runden Draht mit Radius <M>{String.raw`a \gg d_1`}</M> wächst der Widerstand deshalb mit{" "}
              <M>{String.raw`\sqrt\omega`}</M>; Wirk- und Blindanteil sind gleich groß. Der Gleichstromwert ist <M>{String.raw`R_0 = l/(\sigma_1 a^2\pi)`}</M>.
              Ausweg: HF-Litze, Koax-Kabel.
            </p>
          </Prose>
          <Eq
            num="5.12"
            tex={String.raw`\begin{aligned}
&\text{Streifen: } R = \int\dd R = \int_0^l\frac{\mathbb{R}_\square}{b}\dd z = \frac{l}{\sigma_1 d_1 b} \propto \sqrt\omega\\
&\text{Draht: } R = \frac{l}{2\pi a}\sqrt{\frac{\omega\mu}{2\sigma_1}},\quad X = \frac{l}{2\pi a}\sqrt{\frac{\omega\mu}{2\sigma_1}},\qquad \frac{R}{R_0} = \frac a2\sqrt{\frac{\omega\mu\sigma_1}{2}} = \frac{a}{2d_1} \propto \sqrt\omega \gg 1,\qquad R_0 = \frac{1}{\sigma_1}\frac{l}{a^2\pi}
\end{aligned}`}
          />
          <VizCard
            title="Widerstand eines runden Drahtes: Gleichstrom und Skin-Effekt"
            eqs={["5.12", "S. 57"]}
            observe={[
              "Bei a/d₁ = 7 liefert (5.12) R/R₀ = 3,5 – vergleiche die exakte Kurve in Abb. 5.4 (knapp darüber).",
              "Für a ≲ 2d₁ gilt (5.12) nicht mehr; dort geht der Widerstand nach Abb. 5.4 in R₀ über.",
              "Kupferdraht mit a = 1 mm: die Frequenzen 20 kHz … 640 kHz aus Abb. 5.5 entsprechen a/d₁ ≈ 2 … 12.",
              "Kleinerer Radius schiebt den Schnittpunkt zu höheren Frequenzen – deshalb HF-Litze aus vielen dünnen Drähten.",
            ]}
            caption="Die exakte Rechnung für den kreisförmigen Querschnitt (Abb. 5.4) steht im Skriptum nur als Grafik; gezeichnet sind die beiden Grenzfälle."
          >
            <WireResistance />
          </VizCard>
        </Sub>

        <Questions
          items={[
            {
              q: "Wie ist die Eindringtiefe in einen Quasileiter definiert? Wie hängt sie von der Frequenz und der Leitfähigkeit ab?",
              a: (
                <p>
                  <M>{String.raw`d = 1/\alpha \approx \sqrt{2/(\omega\mu\sigma)}`}</M>; das ist jene Tiefe, bei der die Feldstärke auf den{" "}
                  <M>{String.raw`\e^{-1}`}</M>-fachen Wert abgesunken ist. Sie sinkt mit <M>{String.raw`1/\sqrt\omega`}</M> und{" "}
                  <M>{String.raw`1/\sqrt\sigma`}</M>.
                </p>
              ),
            },
            {
              q: "Wie schreibt man die komplexe Dielektrizitätskonstante δ zweckmäßig bei ohmschen Verlusten an?",
              a: (
                <p>
                  <M>{String.raw`\delta = \varepsilon - \j\sigma/\omega = \varepsilon(1-\j s)`}</M> mit <M>{String.raw`s = \sigma/(\varepsilon\omega)`}</M>.
                  Quasileiter: <M>{String.raw`s \gg 1`}</M>, Quasidielektrikum: <M>{String.raw`s \ll 1`}</M>.
                </p>
              ),
            },
          ]}
        />
      </Section>
    </ChapterShell>
  );
}
