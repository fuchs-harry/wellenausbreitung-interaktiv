import type { Metadata } from "next";
import { ChapterShell, Note, Prose, Section, Sub, VizCard } from "@/components/course/Course";
import { Eq, M } from "@/components/math/Tex";
import { chapter } from "@/lib/chapters";
import { ModeChart } from "@/components/chapters/k6/ModeChart";
import { Dispersion } from "@/components/chapters/k6/Dispersion";
import { ModeExplorer } from "@/components/chapters/k6/ModeExplorer";
import { WaveImpedance } from "@/components/chapters/k6/WaveImpedance";
import { TE10Wave } from "@/components/chapters/k6/TE10Wave";
import { Attenuation } from "@/components/chapters/k6/Attenuation";
import { CavitySpectrum } from "@/components/chapters/k6/CavitySpectrum";
import { CavityTE101 } from "@/components/chapters/k6/CavityTE101";
import { FieldEquations, Selbsttest } from "@/components/chapters/k6/Texts";

export const metadata: Metadata = { title: `Kapitel 6 · ${chapter(6).title}` };

const toc = [
  { id: "6.1", title: "Der Rechteckhohlleiter" },
  { id: "6.1.1", title: "TM- und TE-Wellen" },
  { id: "6.1.2", title: "Feldbilder und Feldwellenwiderstand" },
  { id: "6.1.3", title: "Der Grundmodus TE₁₀" },
  { id: "6.1.4", title: "Leistungstransport und Dämpfung" },
  { id: "6.2", title: "Hohlraumresonatoren" },
  { id: "6.2.1", title: "Die Kreisgüte" },
  { id: "6.2.2", title: "Analogie zum Schwingkreis" },
];

export default function Page() {
  return (
    <ChapterShell
      n={6}
      toc={toc}
      intro={
        <p>
          Ein Rechteckhohlleiter ist ein metallisches Rohr mit dem Querschnitt <M>{String.raw`a\times b`}</M>, gefüllt mit einem
          verlustfreien Medium <M>{String.raw`\varepsilon,\mu`}</M>. An der ideal leitenden Wand verschwinden die Normalkomponente von{" "}
          <M>{String.raw`\vec B`}</M> und die Tangentialkomponente von <M>{String.raw`\vec E`}</M> – deshalb ist <em>keine TEM-Welle</em>{" "}
          möglich. Stattdessen breiten sich TE- und TM-Moden aus, jede erst oberhalb ihrer Grenzfrequenz: Der Hohlleiter ist ein Hochpass.
          Schließt man ihn an beiden Enden kurz, entsteht ein Hohlraumresonator.
        </p>
      }
    >
      {/* ------------------------------------------------------------ 6.1 */}
      <Section id="6.1" title="Der Rechteckhohlleiter">
        <Sub id="6.1.1" title="TM- und TE-Wellen">
          <Prose>
            <p>
              Die Koordinaten liegen an der Innenwand: <M>x</M> entlang der Breite <M>a</M>, <M>y</M> nach unten entlang der Höhe{" "}
              <M>b</M>, <M>z</M> in Ausbreitungsrichtung (S. 115). Für TE-Wellen (H-Wellen) wird nur <M>{String.raw`H_z`}</M>, für TM-Wellen
              (E-Wellen) nur <M>{String.raw`E_z`}</M> angesetzt; beide Lösungen sind unabhängig voneinander.
            </p>
          </Prose>
          <Eq num="6.1" label="Ansatz TE-Wellen" tex={String.raw`\begin{gathered}H_z = A\cos(k_x x)\cos(k_y y)\,\e^{-\j k_z z}\\ E_z = 0\end{gathered}`} />
          <Eq num="6.2" label="Ansatz TM-Wellen" tex={String.raw`\begin{gathered}E_z = B\sin(k_x x)\sin(k_y y)\,\e^{-\j k_z z}\\ H_z = 0\end{gathered}`} />
          <Prose>
            <p>
              An den Wänden muss <M>{String.raw`E_\mathrm{tang}`}</M> Nullstellen und <M>{String.raw`H_z`}</M> Maxima haben. Das geht nur
              mit ganzzahligen Vielfachen von Halbwellen über die Breite und die Höhe – die Indizes <M>m</M>, <M>n</M> kennzeichnen die
              Moden. Die Separationsbedingung verknüpft dann die Querwellenzahlen mit <M>{String.raw`k_z`}</M>:
            </p>
          </Prose>
          <Eq num="6.3 / 6.4" tex={String.raw`k_x = \frac{m\pi}{a},\qquad k_y = \frac{n\pi}{b}`} />
          <Eq
            num="6.5"
            boxed
            label="Separationsbedingung"
            tex={String.raw`\begin{gathered}\left(\frac{m\pi}{a}\right)^2 + \left(\frac{n\pi}{b}\right)^2 + k_z^2 = \omega^2\varepsilon\mu\\ k = \frac{2\pi}{\lambda} = \omega\sqrt{\varepsilon\mu},\qquad k_z = \frac{2\pi}{\lambda_{\mathrm H,m,n}}\end{gathered}`}
          />
          <Prose>
            <p>
              Aus der bekannten freien Wellenlänge <M>\lambda</M> im Medium folgt die Hohlleiterwellenlänge <M>{String.raw`\lambda_\mathrm{H}`}</M>.
              Die Grenzwellenlänge <M>{String.raw`\lambda_\mathrm{G}`}</M> ist jene freie Wellenlänge, für die{" "}
              <M>{String.raw`\lambda_\mathrm{H}\to\infty`}</M> geht; für <M>{String.raw`\lambda > \lambda_\mathrm{G}`}</M> wird{" "}
              <M>{String.raw`k_z^2 < 0`}</M> und die Mode kann sich nicht ausbreiten.
            </p>
          </Prose>
          <Eq num="6.6" tex={String.raw`\lambda_{\mathrm H,m,n} = \frac{\lambda}{\sqrt{1 - \lambda^2\left(\left(\frac{m}{2a}\right)^2 + \left(\frac{n}{2b}\right)^2\right)}}`} />
          <Eq num="6.7" boxed label="Grenzwellenlänge" tex={String.raw`\lambda_{\mathrm G,m,n} = \frac{1}{\sqrt{\left(\frac{m}{2a}\right)^2 + \left(\frac{n}{2b}\right)^2}}`} />
          <Eq num="6.8" tex={String.raw`\lambda_\mathrm{H} = \frac{\lambda}{\sqrt{1 - \left(\frac{\lambda}{\lambda_\mathrm{G}}\right)^2}}`} />
          <Eq num="6.9" label="Grenzfrequenz" tex={String.raw`f_{\mathrm G,m,n} = \frac{c_0}{\sqrt{\mu_r\varepsilon_r}}\sqrt{\left(\frac{m}{2a}\right)^2 + \left(\frac{n}{2b}\right)^2}`} />
          <Prose>
            <p>
              Trägt man die Bedingung <M>{String.raw`\lambda = \lambda_{\mathrm G,m,n}`}</M> in der Ebene <M>{String.raw`(a/\lambda,\ b/\lambda)`}</M>{" "}
              auf, entsteht die <strong>Modenkarte</strong> (S. 119). Ein bestimmter Hohlleiter liegt auf einem Strahl durch den Ursprung mit
              Steigung <M>{String.raw`b/a`}</M>; mit steigender Frequenz wandert sein Arbeitspunkt nach außen und überquert eine Grenzkurve
              nach der anderen.
            </p>
          </Prose>
          <VizCard
            title="Modenkarte: welche Moden sind ausbreitungsfähig?"
            eqs={["6.7", "6.9", "S. 119"]}
            observe={[
              "X-Band bei 10 GHz: der Arbeitspunkt liegt im markierten Feld „nur TE₁₀“. Erhöhe f – bei 13,1 GHz kommt TE₂₀ dazu, bei 14,8 GHz TE₀₁.",
              "Im Feld „keine Welle“ ist a < λ/2 und b < λ/2: unterhalb von f_G,10 = c₀/(2a) breitet sich gar nichts aus.",
              "Verkleinere b: die TE₀₁-Grenze rückt nach oben, der Eindeutigkeitsbereich von TE₁₀ wird breiter (bis höchstens zur TE₂₀-Grenze).",
              "Linien mit Index mn (m, n ≥ 1) gelten zugleich für TE_mn und TM_mn – beide haben dieselbe Grenzwellenlänge.",
            ]}
          >
            <ModeChart />
          </VizCard>
          <Prose>
            <p>
              Weil <M>{String.raw`k_z`}</M> nicht proportional zu <M>\omega</M> ist, hängen Phasen- und Gruppengeschwindigkeit von der Frequenz
              ab – der Hohlleiter ist dispersiv. Im Dispersionsdiagramm <M>{String.raw`k_z(f)`}</M> ist <M>{String.raw`v_\mathrm{P} = \omega/k_z`}</M>{" "}
              durch die Sekante vom Ursprung zum Arbeitspunkt bestimmt, <M>{String.raw`v_\mathrm{G} = \dd\omega/\dd k_z`}</M> durch die Tangente.
            </p>
          </Prose>
          <Eq
            label="Phasen- und Gruppengeschwindigkeit (S. 117)"
            boxed
            tex={String.raw`\begin{gathered}v_\mathrm{P} = \frac{c}{\sqrt{1 - \left(\frac{\lambda}{\lambda_\mathrm{G}}\right)^2}} = \frac{\omega}{k_z},\qquad \frac{v_\mathrm{P}}{c} = \frac{\lambda_\mathrm{H}}{\lambda}\\ v_\mathrm{G} = c\sqrt{1 - \left(\frac{\lambda}{\lambda_\mathrm{G}}\right)^2} = \frac{\dd\omega}{\dd k_z} = \frac{1}{\dd k_z/\dd\omega}\end{gathered}`}
          />
          <VizCard
            title="Dispersionsdiagramm"
            eqs={["6.5", "6.9", "S. 117", "S. 127"]}
            observe={[
              "Alle Kurven starten bei ihrer Grenzfrequenz mit k_z = 0 und nähern sich für hohe f der Geraden der HEW (k = ω√(εµ)).",
              "Gestrichelte Sekante ∝ 1/v_P liegt unter der HEW-Geraden → v_P > c. Gepunktete Tangente ist steiler → v_G < c.",
              "Nahe der Grenzfrequenz: v_P → ∞, v_G → 0. Ansicht „v/c über λ/λ_G“ zeigt das als Bild von S. 117; bei fester Frequenz liegen höhere Moden näher an λ/λ_G = 1.",
              "Prüfungsbeispiel (a = 4 cm, b = 3 cm, εr = 3): nur TE₁₀ breitet sich zwischen 2,16 GHz und 2,89 GHz (TE₀₁) aus.",
            ]}
          >
            <Dispersion />
          </VizCard>
          <Note kind="merke">
            Der Hohlleiter ist offenbar nur für einen bestimmten Frequenzbereich zur Signalübertragung geeignet (S. 117): unterhalb von{" "}
            <M>{String.raw`f_{\mathrm G,10}`}</M> geht nichts durch, oberhalb der nächsten Grenzfrequenz laufen mehrere Moden mit
            unterschiedlichen Geschwindigkeiten.
          </Note>
        </Sub>

        <Sub id="6.1.2" title="Feldbilder und Feldwellenwiderstand">
          <Prose>
            <p>
              Aus <M>{String.raw`H_z`}</M> bzw. <M>{String.raw`E_z`}</M> folgen die transversalen Komponenten (S. 118). Bei TE-Wellen stammen
              alle Terme von <M>{String.raw`H_z`}</M>; <M>{String.raw`n = 0`}</M> ist erlaubt (wichtigste Lösung: <M>{String.raw`\mathrm{H}_{10}`}</M>
              ). Bei TM-Wellen ist <M>{String.raw`E_z \propto \sin\sin`}</M>, also müssen <M>{String.raw`m \neq 0`}</M> und <M>{String.raw`n \neq 0`}</M>{" "}
              sein; <M>{String.raw`\mathrm{E}_{11}`}</M> ist der niedrigste TM-Modus.
            </p>
          </Prose>
          <FieldEquations />
          <VizCard
            title="Feldbilder im Querschnitt"
            eqs={["S. 118", "S. 119"]}
            caption="Gezeigt sind die cos/sin-Ortsabhängigkeiten von S. 118 (gemeinsame Faktoren j·e^(−jk_z z) und positive Vorfaktoren weggelassen); E- und H-Pfeile sind jeweils auf ihr Maximum normiert."
            observe={[
              "TE₁₀: E zeigt nur in y-Richtung und ist über die Höhe konstant – „keine Änderung des Feldbildes in y-Richtung“ (S. 121).",
              "E trifft immer senkrecht auf die Wände, H streift immer tangential (Wandströme) – vergleiche TE₁₁ und TM₁₁.",
              "E- und H-Pfeile stehen überall senkrecht aufeinander; m und n zählen die Halbwellen in x bzw. y.",
              "Versuche TM₁₀ oder TE₀₀: alle Komponenten verschwinden, diese Moden gibt es nicht.",
            ]}
          >
            <ModeExplorer />
          </VizCard>
          <Prose>
            <p>
              Das Verhältnis der transversalen Feldkomponenten ist der Feldwellenwiderstand. Einsetzen in die modalen Lösungen liefert für
              TE- und TM-Wellen zwei Ausdrücke mit derselben Wurzel wie bei <M>{String.raw`v_\mathrm{P}`}</M> und <M>{String.raw`v_\mathrm{G}`}</M>:
            </p>
          </Prose>
          <Eq
            label="Feldwellenwiderstand (S. 124)"
            boxed
            tex={String.raw`\begin{gathered}Z_\mathrm{W} = \frac{E_x}{H_y} = -\frac{E_y}{H_x}\\ Z_\mathrm{TE} = \frac{\omega\mu}{k_z} = \frac{\eta}{\sqrt{1-\left(\frac{\lambda}{\lambda_\mathrm{G}}\right)^2}},\qquad Z_\mathrm{TM} = \frac{k_z}{\omega\varepsilon} = \eta\sqrt{1-\left(\frac{\lambda}{\lambda_\mathrm{G}}\right)^2}\end{gathered}`}
          />
          <VizCard
            title="Feldwellenwiderstand von TE- und TM-Wellen"
            eqs={["S. 124", "Kap. 5, Folie 58", "Übung 13"]}
            observe={[
              "Bei der Grenzfrequenz geht Z_TE → ∞ und Z_TM → 0; für f ≫ f_G nähern sich beide η₀ ≈ 377 Ω (luftgefüllt).",
              "√(Z_TE·Z_TM) bleibt immer η₀: es gilt Z_W,TM · Z_W,TE = µ/ε = η² (Kap. 5, Folie 58).",
              "X-Band, 10 GHz (f/f_G ≈ 1,53): Z_TE ≈ 499 Ω; der Leitungswellenwiderstand Z_L = Z_W·2b/a (Übung 13) ist ≈ 444 Ω.",
            ]}
          >
            <WaveImpedance />
          </VizCard>
        </Sub>

        <Sub id="6.1.3" title="Der Grundmodus TE₁₀">
          <Prose>
            <p>
              Mit <M>{String.raw`m = 1,\ n = 0`}</M> wird <M>{String.raw`\kappa^2 = (\pi/a)^2`}</M> und die Grenzwellenlänge ist{" "}
              <M>{String.raw`\lambda_\mathrm{G} = 2a`}</M> (S. 119). Von den sechs Feldkomponenten bleiben nur drei übrig (S. 128):
            </p>
          </Prose>
          <Eq
            label="Felder der TE₁₀-Welle (S. 128)"
            tex={String.raw`\begin{aligned}E_y &= -\frac{\j\omega\mu}{\pi}aA\sin\left(\frac{\pi}{a}x\right)\e^{-\j k_z z}\\ H_x &= \frac{\j k_z}{\pi}aA\sin\left(\frac{\pi}{a}x\right)\e^{-\j k_z z}\\ H_z &= A\cos\left(\frac{\pi}{a}x\right)\e^{-\j k_z z}\end{aligned}`}
          />
          <Eq tex={String.raw`\lambda_\mathrm{H} = \frac{2\pi}{k_z} = \frac{\lambda}{\sqrt{1 - \left(\frac{\lambda}{2a}\right)^2}}`} />
          <Prose>
            <p>
              Die Momentanwerte erhält man als <M>{String.raw`\Re\{\ldots\,\e^{\j\omega t}\}`}</M>. <M>{String.raw`H_x`}</M> und{" "}
              <M>{String.raw`H_z`}</M> sind räumlich orthogonal und um 90° phasenverschoben. Wo ihre Amplituden gleich sind, dreht sich{" "}
              <M>{String.raw`\vec H`}</M> zirkular (Übung 11):
            </p>
          </Prose>
          <Eq
            label="Zirkulares Drehfeld (Übung 11)"
            tex={String.raw`\begin{aligned}x_0 &= \frac{a}{\pi}\arctan\left(\frac{\pi}{a k_z}\right)\\ &= \frac{a}{\pi}\arctan\left(\frac{\lambda}{2a}\,\frac{1}{\sqrt{1-(\lambda/(2a))^2}}\right)\end{aligned}`}
          />
          <VizCard
            title="TE₁₀-Welle in der Draufsicht"
            eqs={["6.5", "S. 128", "Übung 11"]}
            caption="Draufsicht wie auf S. 120: z nach rechts, x nach unten, y in die Zeichenebene. Gleicher Maßstab in x und z."
            observe={[
              "Das Muster wandert pro Periode um λ_H. Senke f Richtung 6,56 GHz: λ_H wird riesig, H_x schrumpft gegenüber H_z.",
              "Unter der Grenzfrequenz wird k_z imaginär: die Felder klingen in z exponentiell ab, statt zu laufen. H_x und H_z schwingen dann gleichphasig, E_y um 90° versetzt – evaneszente Felder transportieren keine Leistung.",
              "Bei 10 GHz liegt das Drehfeld bei x₀ ≈ 5,2 mm (rechtsdrehend) und a − x₀ ≈ 17,7 mm (linksdrehend).",
            ]}
          >
            <TE10Wave />
          </VizCard>
        </Sub>

        <Sub id="6.1.4" title="Leistungstransport und Dämpfung: Power Loss Method">
          <Prose>
            <p>
              Bei realen Wänden mit endlicher Leitfähigkeit nimmt die transportierte Leistung exponentiell ab. Statt die Felder mit Verlusten neu zu
              berechnen, nimmt man das verlustfreie Feldbild, berechnet damit die transportierte Leistung und die Wandverluste und bildet den
              Quotienten:
            </p>
          </Prose>
          <Eq label="Ansatz (S. 128)" tex={String.raw`P(z) = P_0\,\e^{-2\alpha z}`} />
          <Eq num="6.10" boxed tex={String.raw`\begin{gathered}\frac{\partial}{\partial z}P(z) = -2\alpha P(z)\\ \Rightarrow\quad \alpha = \frac{1}{2P(z)}\left(-\frac{\partial}{\partial z}P(z)\right)\end{gathered}`} />
          <Eq num="6.11" tex={String.raw`\begin{aligned}P &= \int\Re\{\vec T\}\cdot\dd\vec F\\ &= -\frac12\int_0^a\!\!\int_0^b E_y H_x^*\,\dd x\,\dd y\\ &= \frac{\omega k_z\mu}{4}\,ab\left(\frac{aA}{\pi}\right)^2\end{aligned}`} />
          <Eq
            num="6.12"
            tex={String.raw`\begin{gathered}-\dd P = \frac12|H_\mathrm{tang}|^2\,\mathbb R_\mathrm M\,\dd F\\ \Rightarrow\ -\frac{\partial}{\partial z}P = A^2\mathbb R_\mathrm M\left(\frac a2\left(1+\left(\frac{2a}{\lambda_\mathrm H}\right)^2\right)+b\right)\\ \boxed{\alpha = \frac{\pi}{\omega\mu}\mathbb R_\mathrm M\frac{\lambda_\mathrm H}{a^3 b}\left(\frac a2\left(1+\left(\frac{2a}{\lambda_\mathrm H}\right)^2\right)+b\right)}\ \text{in Np/m}\end{gathered}`}
          />
          <Prose>
            <p>
              <M>{String.raw`\mathbb R_\mathrm M`}</M> ist der Oberflächenwiderstand der Metallwand aus Kapitel 5, mit der Eindringtiefe{" "}
              <M>d</M> aus Kapitel 3. Weil <M>d</M> mit wachsender Frequenz kleiner wird, steigt <M>{String.raw`\mathbb R_\mathrm M`}</M>.
            </p>
          </Prose>
          <Eq num="5.11 / 3.21" tex={String.raw`\mathbb R_\mathrm M = \frac{1}{\sigma d},\qquad d = \sqrt{\frac{2}{\omega\mu\sigma}}`} />
          <VizCard
            title="Dämpfung der TE₁₀-Welle (Power Loss Method)"
            eqs={["6.10", "6.11", "6.12", "5.11", "3.21"]}
            observe={[
              "Nahe f_G divergiert α: der Transport P ∝ k_z geht gegen null, während die Wandverluste endlich bleiben.",
              "X-Band, Kupfer: Minimum ≈ 0,093 dB/m bei ≈ 15,4 GHz; bei 10 GHz ≈ 0,11 dB/m (Prüfungsbeispiel mit σ = 5,7·10⁷ S/m: 0,109 dB/m).",
              "„Folie S. 131“ reproduziert die TE₁₀-Kurven der Folie: flache Hohlleiter (b/a = 1/10) dämpfen viel stärker, weil P ∝ b, die Verluste auf den Breitseiten aber nicht von b abhängen.",
              "Die Aufteilung zeigt, auf welchen Wänden die Verluste entstehen (Hx bzw. Hz auf den Breitseiten, Hz auf den Schmalseiten).",
            ]}
          >
            <Attenuation />
          </VizCard>
          <Note kind="pruefung" title="Vorgangsweise für die Power Loss Method (S. 132)">
            <p>
              Feldbild berechnen → Ansatz <M>{String.raw`P(z) = P_0\e^{-2\alpha z}`}</M> → Differentiation nach <M>z</M> ergibt (6.10) → transportierte
              Leistung mit dem Poyntingvektor <M>{String.raw`P = \int\Re\{\vec T\}\cdot\dd\vec F`}</M> → Leistungsabnahme mit{" "}
              <M>{String.raw`-\dd P = \tfrac12|H_\mathrm{tang}|^2\mathbb R_\mathrm M\dd F`}</M>. 1 Np ≙ 8,7 dB.
            </p>
          </Note>
        </Sub>
      </Section>

      {/* ------------------------------------------------------------ 6.2 */}
      <Section id="6.2" title="Hohlraumresonatoren">
        <Prose>
          <p>
            Ein an zwei Stellen perfekt kurzgeschlossenes Hohlleiterstück der Länge <M>c</M>: hin- und rücklaufende Welle interferieren zu einer
            stehenden Welle. Das geht nur, wenn <M>c</M> ein Vielfaches der halben Hohlleiterwellenlänge ist – damit wird auch{" "}
            <M>{String.raw`k_z`}</M> quantisiert, und die Separationsbedingung liefert diskrete Resonanzfrequenzen.
          </p>
        </Prose>
        <Eq tex={String.raw`\begin{gathered}c = p\,\frac{\lambda_\mathrm{H}}{2},\qquad p = 0, 1, 2, \ldots\\ k_z = \frac{2\pi}{\lambda_\mathrm{H}} = \frac{p\pi}{c}\end{gathered}`} />
        <Eq
          num="6.13"
          boxed
          label="Resonanzfrequenzen"
          tex={String.raw`\begin{gathered}\left(\frac{m\pi}{a}\right)^2 + \left(\frac{n\pi}{b}\right)^2 + \left(\frac{p\pi}{c}\right)^2 = \omega_{mnp}^2\varepsilon\mu\\ \omega_{mnp} = \pi v\sqrt{\left(\frac{m}{a}\right)^2 + \left(\frac{n}{b}\right)^2 + \left(\frac{p}{c}\right)^2}\end{gathered}`}
        />
        <Prose>
          <p>
            <strong>TE<sub>mnp</sub></strong>-Schwingungen: <M>m</M> oder <M>n</M> darf null sein, <M>{String.raw`p \neq 0`}</M>.{" "}
            <strong>TM<sub>mnp</sub></strong>-Schwingungen: <M>m</M> und <M>n</M> ungleich null, <M>{String.raw`p = 0`}</M> erlaubt (S. 133).
          </p>
        </Prose>
        <VizCard
          title="Resonanzfrequenzen des Quaderresonators"
          eqs={["6.13", "S. 133"]}
          observe={[
            "Prüfungsbeispiel 4 × 2 × 4 cm, Luft: Grundmodus TE₁₀₁ bei 5,30 GHz; mit εr = 2,5 sinkt sie um √2,5 auf 3,35 GHz.",
            "b geht in f₁₀₁ nicht ein: Ändere b – die TE₁₀₁-Linie bleibt stehen, Moden mit n ≠ 0 verschieben sich. Ist b nicht die kleinste Abmessung, ist TE₁₀₁ nicht mehr der Grundmodus.",
            "Übung 12 (3 × 1 × 4 cm) ohne Draht: TE₁₀₁ bei 6,25 GHz, TE₁₀₂ bei 9,01 GHz.",
          ]}
        >
          <CavitySpectrum />
        </VizCard>

        <Sub id="6.2.1" title="Die Kreisgüte">
          <Prose>
            <p>
              Die unbelastete (innere) Güte vergleicht die mittlere gespeicherte Energie <M>W</M> mit der Energie <M>{String.raw`P\cdot T`}</M>, die
              während einer Schwingungsperiode in den Wänden verloren geht. Die Verlustleistung folgt wieder aus der Power Loss Method.
            </p>
          </Prose>
          <Eq
            label="Unbelastete Güte (S. 136)"
            boxed
            tex={String.raw`\begin{gathered}Q_{0,mnp} = \frac{\omega_{mnp}W}{P} = \frac{2\pi W}{PT}\\ W = \frac14\int_\mathcal V\left(\varepsilon\vec E\cdot\vec E^* + \mu\vec H\cdot\vec H^*\right)\dd\mathcal V\\ P = \frac12\mathbb R_\mathrm M\oint_\Sigma\vec H_\mathrm{tang}\cdot\vec H^*_\mathrm{tang}\,\dd F\end{gathered}`}
          />
          <Eq
            label="Resultate für die H₁₀₁-Schwingung (S. 137)"
            tex={String.raw`\begin{aligned}
\lambda_{101} &= \frac{2ac}{\sqrt{a^2+c^2}},\qquad \omega_{101} = \frac{\pi}{\sqrt{\varepsilon\mu}}\frac{\sqrt{a^2+c^2}}{ac}\\
E_y &= -2\omega\mu\frac{a}{\pi}A\sin\left(\frac{\pi}{a}x\right)\sin\left(\frac{\pi}{c}z\right)\\
H_x &= 2\j k_z\frac{a}{\pi}A\sin\left(\frac{\pi}{a}x\right)\cos\left(\frac{\pi}{c}z\right)\\
H_z &= -2\j A\cos\left(\frac{\pi}{a}x\right)\sin\left(\frac{\pi}{c}z\right)\\
W_e &= W_m = A^2\mu\frac{a^2+c^2}{4c^2}abc\\
P &= A^2\mathbb R_\mathrm M\frac{ac(a^2+c^2)+2b(a^3+c^3)}{c^2}\\
Q_0 &= \frac{\pi\eta}{2\mathbb R_\mathrm M}\,\frac{b\sqrt{(a^2+c^2)^3}}{ac(a^2+c^2)+2b(a^3+c^3)}\\
&\text{(Quader)}\\
Q_0 &= \frac{\pi\eta\sqrt2}{6\mathbb R_\mathrm M}\quad\text{(Würfel)},\qquad B = \frac{f_0}{Q}
\end{aligned}`}
          />
          <VizCard
            title="TE₁₀₁-Schwingung: stehende Welle und Güte"
            eqs={["S. 136", "S. 137", "5.11"]}
            caption="Draufsicht wie auf S. 134 („Top“): x nach rechts, z nach oben, y in die Zeichenebene."
            observe={[
              "E_y ist reell, H_x und H_z tragen den Faktor j: E ist maximal, wenn H verschwindet, und umgekehrt – die Energie pendelt zwischen elektrischem und magnetischem Feld.",
              "Prüfungsbeispiel (4 × 2 × 4 cm, ℝ_M = 20 mΩ): Q₀ ≈ 10 500, also B = f₀/Q₀ ≈ 0,5 MHz. Gütewerte von 10 000 sind leicht erreichbar (S. 137).",
              "Erhöhe b: Q₀ steigt (b steht im Zähler der Quaderformel). Mit εr = 2,5 sinkt Q₀ bei festem ℝ_M um √2,5, weil η kleiner wird.",
              "Würfel a = b = c: die Quaderformel geht in Q₀ = πη√2/(6ℝ_M) über.",
            ]}
          >
            <CavityTE101 />
          </VizCard>
        </Sub>

        <Sub id="6.2.2" title="Analogie zum Schwingkreis">
          <Prose>
            <p>
              Auf S. 138 wird der Hohlraumresonator Schritt für Schritt aus einem Parallelschwingkreis entwickelt: Die Kapazität wird zu zwei
              Kondensatorplatten, die Spule zu einer einzelnen Windung, dann zu immer mehr parallelen Windungen – bis die Seitenwände geschlossen
              sind und ein Quader entsteht. Das elektrische Feld zwischen den Platten entspricht dem Kondensator, das magnetische Feld in den
              „Windungen“ der Spule.
            </p>
          </Prose>
          <Note kind="merke">
            Wie im Schwingkreis sind im Resonanzfall elektrische und magnetische Energie im Mittel gleich groß, <M>{String.raw`W_e = W_m`}</M>{" "}
            (S. 137), und die Bandbreite ist <M>{String.raw`B = f_0/Q`}</M>. In der Animation oben sieht man den Energieaustausch direkt: E und H
            sind zeitlich um 90° versetzt.
          </Note>
          <Selbsttest />
        </Sub>
      </Section>
    </ChapterShell>
  );
}
