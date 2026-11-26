import type { Metadata } from "next";
import { ChapterShell, Note, Prose, Section, Sub, VizCard } from "@/components/course/Course";
import { Eq, M } from "@/components/math/Tex";
import { chapter } from "@/lib/chapters";
import { RayGeometry } from "@/components/chapters/k4/RayGeometry";
import { FresnelExplorer } from "@/components/chapters/k4/FresnelExplorer";
import { InterfaceField } from "@/components/chapters/k4/InterfaceField";
import { LossyReflection } from "@/components/chapters/k4/LossyReflection";
import { MetalWall } from "@/components/chapters/k4/MetalWall";
import { ParallelPlateModes } from "@/components/chapters/k4/ParallelPlateModes";
import { CutoffPlot } from "@/components/chapters/k4/CutoffPlot";
import { Selbsttest } from "@/components/chapters/k4/Selbsttest";

export const metadata: Metadata = { title: `Kapitel 4 · ${chapter(4).title}` };

const toc = [
  { id: "4.1", title: "Grenzfläche zwischen Dielektrika" },
  { id: "4.1.1", title: "Ideale Dielektrika" },
  { id: "4.1.2", title: "Nichtideale Dielektrika" },
  { id: "4.2", title: "Grenzfläche zu ideal leitfähigem Metall" },
  { id: "4.3", title: "Die Parallelplattenleitung" },
  { id: "4.3.2", title: "TM- und TE-Welle" },
  { id: "4.3.4", title: "Die Grenzfrequenz" },
];

export default function Page() {
  return (
    <ChapterShell
      n={4}
      toc={toc}
      intro={
        <p>
          Was passiert, wenn eine homogene ebene Welle auf eine ebene Grenzfläche trifft? Aus den Randbedingungen bei{" "}
          <M>{String.raw`z = 0`}</M> folgen Reflexionsgesetz, Snelliussches Brechungsgesetz und die Fresnelschen Formeln. An
          einer ideal leitenden Wand entsteht eine in <M>z</M> stehende und in <M>x</M> laufende Welle – und zwei Metallplatten
          ergeben den einfachsten Wellenleiter, die Parallelplattenleitung.
        </p>
      }
    >
      {/* ------------------------------------------------------------ 4.1 */}
      <Section id="4.1" title="Grenzfläche zwischen Dielektrika">
        <Sub id="4.1.1" title="Ideale Dielektrika">
          <Prose>
            <p>
              Zwei Teilräume, jeder homogen, isotrop und verlustlos: Medium 1 (<M>{String.raw`\varepsilon_1,\ \mu_1 = \mu_0,\ \sigma_1 = 0`}</M>) für{" "}
              <M>{String.raw`z < 0`}</M>, Medium 2 (<M>{String.raw`\varepsilon_2,\ \mu_2 = \mu_0,\ \sigma_2 = 0`}</M>) für <M>{String.raw`z > 0`}</M>. Man
              unterscheidet den <strong>TM-Fall</strong> (<M>H</M> parallel zur Grenzfläche, p-Polarisation) und den <strong>TE-Fall</strong> (
              <M>E</M> parallel zur Grenzfläche, s-Polarisation); der allgemeine Fall ist eine Linearkombination aus beiden. Angesetzt werden
              drei HEW – einfallend (<M>{String.raw`\vec i_\mathrm{e}`}</M>), reflektiert (<M>{String.raw`\vec i_\mathrm{r}`}</M>) und transmittiert (
              <M>{String.raw`\vec i_\mathrm{t}`}</M>) –, im TM-Fall:
            </p>
          </Prose>
          <Eq
            label="Ansatz TM-Fall (Folie 41)"
            tex={String.raw`\begin{aligned}
\vec E_\mathrm{e} &= E_0\left(\cos\Theta_\mathrm{e}\,\vec i_x - \sin\Theta_\mathrm{e}\,\vec i_z\right)\e^{-\j k_1(x\sin\Theta_\mathrm{e} + z\cos\Theta_\mathrm{e})}\\
\vec E_\mathrm{r} &= \Gamma_\mathrm{TM}E_0\left(-\cos\Theta_\mathrm{r}\,\vec i_x - \sin\Theta_\mathrm{r}\,\vec i_z\right)\e^{-\j k_1(x\sin\Theta_\mathrm{r} - z\cos\Theta_\mathrm{r})}\\
\vec E_\mathrm{t} &= T_\mathrm{TM}E_0\left(\cos\Theta_\mathrm{t}\,\vec i_x - \sin\Theta_\mathrm{t}\,\vec i_z\right)\e^{-\j k_2(x\sin\Theta_\mathrm{t} + z\cos\Theta_\mathrm{t})}
\end{aligned}`}
          />
          <Eq num="4.1" tex={String.raw`E_\mathrm{tang}\text{ stetig bei } z=0:\qquad (\vec E_\mathrm{e} + \vec E_\mathrm{r})_\mathrm{tang} = (\vec E_\mathrm{t})_\mathrm{tang}`} />
          <Eq num="4.2" tex={String.raw`D_\mathrm{norm}\text{ stetig bei } z=0:\qquad \varepsilon_1(\vec E_\mathrm{e} + \vec E_\mathrm{r})_\mathrm{norm} = \varepsilon_2(\vec E_\mathrm{t})_\mathrm{norm}`} />
          <Prose>
            <p>
              Die Randbedingungen müssen für <em>alle</em> Werte von <M>x</M> gelten. Das geht nur, wenn alle drei Exponentialfaktoren
              dieselbe <M>x</M>-Abhängigkeit haben:
            </p>
          </Prose>
          <Eq tex={String.raw`\forall x\;\Rightarrow\; -\j k_1\sin\Theta_\mathrm{e} = -\j k_1\sin\Theta_\mathrm{r} = -\j k_2\sin\Theta_\mathrm{t},\qquad k_{1,2} = \omega\sqrt{\mu_0\varepsilon_{1,2}}`} />
          <Eq
            boxed
            label="Reflexionsgesetz und Snelliussches Brechungsgesetz (Folie 42)"
            tex={String.raw`\Theta_\mathrm{e} = \Theta_\mathrm{r} = \Theta_1,\qquad \frac{\sin\Theta_1}{\sin\Theta_2} = \frac{k_2}{k_1} = \sqrt{\frac{\varepsilon_2}{\varepsilon_1}} = \frac{n_2}{n_1} = n,\qquad n_i = \sqrt{\varepsilon_i}`}
          />
          <VizCard
            title="Reflexion und Brechung: Phasenanpassung an der Grenzfläche"
            eqs={["Folie 41", "Folie 42"]}
            observe={[
              "Die Wellenberge der einfallenden und der transmittierten Welle treffen sich auf der Grenzfläche in denselben Spurpunkten – genau das verlangt die Bedingung „für alle x“. Ihr Abstand ist λₓ = λ₁/sinΘ₁ = λ₂/sinΘ₂.",
              "Im optisch dichteren Medium ist die Wellenlänge kürzer; damit die Spurpunkte zusammenpassen, knickt die Welle zur Normale hin ab (Θ₂ < Θ₁ für n₂ > n₁).",
              "Stelle n₁ > n₂ ein und erhöhe Θ₁ über Θ₁T: Snellius verlangt dann sinΘ₂ > 1 – es gibt keine transmittierte HEW mehr (Totalreflexion).",
              "Schalte die reflektierten Phasenflächen zu: Sie treffen die Grenzfläche ebenfalls in den Spurpunkten (Θr = Θ₁).",
            ]}
          >
            <RayGeometry />
          </VizCard>

          <Prose>
            <p>
              Setzt man den Ansatz in (4.1) und (4.2) ein, erhält man zwei Gleichungen für <M>\Gamma</M> und <M>T</M>. Ihre Lösung sind die
              Fresnelschen Formeln; mit <M>{String.raw`n = n_2/n_1`}</M> lassen sie sich allein durch den Einfallswinkel <M>{String.raw`\Theta_1`}</M>{" "}
              ausdrücken. Der TE-Fall (Folie 43) geht analog, dort zeigt <M>{String.raw`\vec E`}</M> bei allen drei Wellen in <M>y</M>-Richtung.
            </p>
          </Prose>
          <Eq tex={String.raw`(1-\Gamma_\mathrm{TM})\cos\Theta_1 = T_\mathrm{TM}\cos\Theta_2,\qquad \varepsilon_1(1+\Gamma_\mathrm{TM})\sin\Theta_1 = \varepsilon_2 T_\mathrm{TM}\sin\Theta_2`} />
          <Eq
            boxed
            label="Fresnelsche Formeln für den TM-Fall (Folie 42)"
            tex={String.raw`\begin{aligned}
\Gamma_\mathrm{TM} &= \frac{\sqrt{\varepsilon_2}\cos\Theta_1 - \sqrt{\varepsilon_1}\cos\Theta_2}{\sqrt{\varepsilon_2}\cos\Theta_1 + \sqrt{\varepsilon_1}\cos\Theta_2} = \frac{n^2\cos\Theta_1 - \sqrt{n^2-\sin^2\Theta_1}}{n^2\cos\Theta_1 + \sqrt{n^2-\sin^2\Theta_1}}\\[4pt]
T_\mathrm{TM} &= \frac{2\sqrt{\varepsilon_1}\cos\Theta_1}{\sqrt{\varepsilon_2}\cos\Theta_1 + \sqrt{\varepsilon_1}\cos\Theta_2} = \frac{2n\cos\Theta_1}{n^2\cos\Theta_1 + \sqrt{n^2-\sin^2\Theta_1}}
\end{aligned}`}
          />
          <Eq
            boxed
            label="Fresnelsche Formeln für den TE-Fall (Folie 43)"
            tex={String.raw`\begin{aligned}
\Gamma_\mathrm{TE} &= \frac{\sqrt{\varepsilon_1}\cos\Theta_1 - \sqrt{\varepsilon_2}\cos\Theta_2}{\sqrt{\varepsilon_1}\cos\Theta_1 + \sqrt{\varepsilon_2}\cos\Theta_2} = \frac{\cos\Theta_1 - \sqrt{n^2-\sin^2\Theta_1}}{\cos\Theta_1 + \sqrt{n^2-\sin^2\Theta_1}}\\[4pt]
T_\mathrm{TE} &= \frac{2\sqrt{\varepsilon_1}\cos\Theta_1}{\sqrt{\varepsilon_1}\cos\Theta_1 + \sqrt{\varepsilon_2}\cos\Theta_2} = \frac{2\cos\Theta_1}{\cos\Theta_1 + \sqrt{n^2-\sin^2\Theta_1}}
\end{aligned}`}
          />
          <Prose>
            <p>
              Der Zähler von <M>{String.raw`\Gamma_\mathrm{TM}`}</M> hat eine Nullstelle, den <strong>Brewster-Winkel</strong>;{" "}
              <M>{String.raw`\Gamma_\mathrm{TE}`}</M> ist dagegen immer <M>{String.raw`\neq 0`}</M>. Solange eine transmittierte HEW existiert, ist{" "}
              <M>{String.raw`\Gamma \in \mathbb{R}`}</M>: die Phase bei Reflexion ist <M>0</M> oder <M>\pi</M>. Kommt die Welle aus dem dichteren
              Medium (<M>{String.raw`n_2 < n_1`}</M>), gibt es ab dem Grenzwinkel <M>{String.raw`\Theta_{1T}`}</M> Totalreflexion.
            </p>
          </Prose>
          <Eq boxed label="Brewster-Winkel (Folie 44)" tex={String.raw`\Gamma_\mathrm{TM} = 0 \;\Leftarrow\; \tan\Theta_B = \sqrt{\frac{\varepsilon_2}{\varepsilon_1}} = \frac{n_2}{n_1} = n`} />
          <Eq
            label="Phasenwinkel bei Reflexion und Totalreflexion (Folie 45)"
            tex={String.raw`\begin{aligned}
&\Theta_1 < \Theta_B:\ \Gamma_\mathrm{TM} > 0,\ \phi_\mathrm{TM} = 0; \qquad \Theta_1 > \Theta_B:\ \Gamma_\mathrm{TM} < 0,\ \phi_\mathrm{TM} = \pi\\
&n_2 < n_1:\qquad \sin\Theta_{1T} = \frac{n_2}{n_1} = n
\end{aligned}`}
          />
          <Note kind="hinweis" title="Beweis des Brewster-Winkels (handschriftlich, Folie 42)">
            <p>
              Zähler von <M>{String.raw`\Gamma_\mathrm{TM}`}</M> null setzen und quadrieren:
            </p>
            <Eq
              tex={String.raw`\begin{aligned}
&n^2\cos\Theta_B = \sqrt{n^2-\sin^2\Theta_B}\;\Rightarrow\; n^4\cos^2\Theta_B = n^2-1+\cos^2\Theta_B\;\Rightarrow\;(n^4-1)\cos^2\Theta_B = n^2-1\\
&\cos\Theta_B = \sqrt{\frac{n^2-1}{n^4-1}},\quad \sin\Theta_B = \sqrt{1-\frac{n^2-1}{n^4-1}} = \sqrt{\frac{n^4-n^2}{n^4-1}}\;\Rightarrow\;\tan\Theta_B = \sqrt{\frac{n^4-n^2}{n^2-1}} = n
\end{aligned}`}
            />
          </Note>
          <VizCard
            title="Fresnelsche Formeln: Reflexion über dem Einfallswinkel"
            eqs={["Folie 42", "Folie 43", "Folie 44", "Folie 45"]}
            observe={[
              <>
                Die beiden Voreinstellungen reproduzieren die Bilder auf Folie 44: <M>{String.raw`\Theta_B = 56{,}3^\circ`}</M> (Luft → Glas) bzw.{" "}
                <M>{String.raw`33{,}7^\circ`}</M> (Glas → Luft), <M>{String.raw`\Theta_{1T} = 41{,}8^\circ`}</M>.
              </>,
              <>
                <M>{String.raw`|\Gamma_\mathrm{TM}|^2`}</M> geht beim Brewster-Winkel auf null, <M>{String.raw`|\Gamma_\mathrm{TE}|^2`}</M> nie. Bei
                streifendem Einfall (<M>{String.raw`\Theta_1 \to 90^\circ`}</M>) wird in beiden Fällen alles reflektiert.
              </>,
              <>
                Ansicht „Γ (reell)“: <M>{String.raw`\Gamma_\mathrm{TM}`}</M> wechselt bei <M>{String.raw`\Theta_B`}</M> das Vorzeichen – das ist der
                Phasensprung <M>{String.raw`0 \leftrightarrow \pi`}</M>. Für <M>{String.raw`\Theta_1 > \Theta_{1T}`}</M> ist <M>\Gamma</M> komplex mit{" "}
                <M>{String.raw`|\Gamma| = 1`}</M>, die Phase steigt dann stetig an.
              </>,
              <>
                Bei <M>{String.raw`\Theta_1 = 0`}</M> gilt <M>{String.raw`\Gamma_\mathrm{TM} = -\Gamma_\mathrm{TE}`}</M>: dieselbe Welle, nur zeigt im
                TM-Ansatz die Bezugsrichtung von <M>{String.raw`\vec E_\mathrm{r}`}</M> umgekehrt (<M>{String.raw`-\cos\Theta_\mathrm{r}\,\vec i_x`}</M>).
              </>,
            ]}
          >
            <FresnelExplorer />
          </VizCard>

          <Prose>
            <p>
              Bei Totalreflexion wird <M>{String.raw`n^2 - \sin^2\Theta_1`}</M> negativ. Mit <M>{String.raw`k_2 = n k_1`}</M> und{" "}
              <M>{String.raw`n\cos\Theta_2 = \sqrt{n^2-\sin^2\Theta_1}`}</M> (die beiden Formen der Fresnelschen Formeln) wird der{" "}
              <M>z</M>-Exponent der transmittierten Welle reell: Das Feld in Medium 2 läuft nur noch entlang der Grenzfläche und klingt in{" "}
              <M>z</M> exponentiell ab – eine <strong>evaneszente Welle</strong> (Folie 44a).
            </p>
          </Prose>
          <Eq
            tex={String.raw`k_2\cos\Theta_\mathrm{t} = k_1\sqrt{n^2-\sin^2\Theta_1} = -\j k_1\sqrt{\sin^2\Theta_1 - n^2}\;\Rightarrow\;\vec E_\mathrm{t} \propto \e^{-k_1\sqrt{\sin^2\Theta_1-n^2}\,z}\;\e^{-\j k_1 x\sin\Theta_1}\qquad(\Theta_1 > \Theta_{1T})`}
          />
          <VizCard
            title="Momentaufnahme: Feld an der Grenzfläche"
            eqs={["Folie 41", "Folie 42", "Folie 43", "Folie 44a"]}
            observe={[
              "Voreinstellung Glas → Luft, 55° (> Θ₁T): In Medium 1 entsteht in z ein Stehwellenmuster, das in x läuft; in Medium 2 klingt das Feld exponentiell ab (evaneszente Welle).",
              "Verkleinere Θ₁ unter 41,8°: Die transmittierte Welle wird wieder eine laufende HEW, das Stehwellenmuster in Medium 1 wird schwächer (|Γ| < 1).",
              <>
                TM, <M>{String.raw`e_x`}</M>: Die Tangentialkomponente ist bei <M>{String.raw`z = 0`}</M> stetig (4.1). TM, <M>{String.raw`e_z`}</M>: Sie
                springt um den Faktor <M>{String.raw`\varepsilon_1/\varepsilon_2`}</M>, denn <M>{String.raw`D_\mathrm{norm}`}</M> ist stetig (4.2).
              </>,
              "TM mit Luft → Glas bei Θ₁ = 56,3° (Brewster): kein Stehwellenmuster in Medium 1 – es gibt keine reflektierte Welle.",
            ]}
          >
            <InterfaceField />
          </VizCard>
          <Note kind="hinweis">
            <p>
              Folie 44a zeigt dasselbe als Feldlinienbild („Momentaufnahme – Zeit eingefroren“) einer totalreflektierten TM-Welle,
              allerdings mit anders gewähltem Koordinatensystem (<M>x</M> senkrecht zur Grenzfläche). Handschriftlich: evaneszente Welle
              im Medium 2, „eingeschwungener“ Zustand; beachte <M>{String.raw`\divg\vec E = 0`}</M>, <M>{String.raw`\divg\vec H = 0`}</M>.
            </p>
          </Note>
        </Sub>

        <Sub id="4.1.2" title="Nichtideale Dielektrika">
          <Prose>
            <p>
              Haben die Medien eine Leitfähigkeit, tritt an die Stelle von <M>\varepsilon</M> die komplexe Dielektrizitätskonstante{" "}
              <M>\delta</M>. Damit wird <M>{String.raw`n^2`}</M> komplex, und die Fresnelschen Formeln liefern <strong>komplexe Reflexionsfaktoren</strong>,
              zerlegbar in Betrag und Phase. Aus dem Brewster-Winkel wird ein <strong>Quasi-Brewster-Winkel</strong>: ein Reflexionsminimum, das nicht
              mehr null erreicht.
            </p>
          </Prose>
          <Eq
            label="Folie 45 · Fragenkatalog Fr. 23"
            tex={String.raw`\delta_{1,2} = \varepsilon_{1,2} - \j\frac{\sigma_{1,2}}{\omega},\qquad n^2 = \frac{\delta_2}{\delta_1},\qquad \delta = \varepsilon(1-\j s),\ \ s = \frac{\sigma}{\omega\varepsilon}`}
          />
          <VizCard
            title="Verlustbehaftetes Medium 2: Quasi-Brewster-Winkel"
            eqs={["Folie 42", "Folie 43", "Folie 45"]}
            caption="Medium 1 ist Luft (δ₁ = ε₀), Medium 2 hat δ₂ = ε₂(1 − j s₂). Gepunktet: derselbe Fall ohne Verluste."
            observe={[
              <>
                Für <M>{String.raw`s_2 \to 0`}</M> erreicht <M>{String.raw`|\Gamma_\mathrm{TM}|`}</M> bei{" "}
                <M>{String.raw`\Theta_B = \arctan\sqrt{\varepsilon_{r2}}`}</M> exakt null.
              </>,
              <>
                Mit wachsendem <M>{String.raw`s_2`}</M> bleibt nur ein Minimum <M>{String.raw`> 0`}</M> (Quasi-Brewster-Winkel), das sich zu größeren
                Winkeln verschiebt.
              </>,
              <>
                Der Phasensprung von <M>{String.raw`\phi_\mathrm{TM}`}</M> (<M>{String.raw`0 \to \pi`}</M>) wird zu einem stetigen Übergang –{" "}
                <M>\Gamma</M> ist jetzt komplex.
              </>,
            ]}
          >
            <LossyReflection />
          </VizCard>
        </Sub>
      </Section>

      {/* ------------------------------------------------------------ 4.2 */}
      <Section id="4.2" title="Grenzfläche zu ideal leitfähigem Metall">
        <Prose>
          <p>
            Im TM-Fall vor einer ideal leitenden Wand gibt es keine transmittierte Welle. Einfallende und reflektierte Welle sind HEW in Medium 1,
            und an der Wand muss das tangentiale <M>E</M>-Feld verschwinden. Daraus folgt sofort das Reflexionsgesetz und{" "}
            <M>{String.raw`\Gamma_\mathrm{TM} = 1`}</M> (der TE-Fall geht analog).
          </p>
        </Prose>
        <Eq tex={String.raw`\frac{E_\mathrm{e}}{H_\mathrm{e}} = \frac{E_\mathrm{r}}{H_\mathrm{r}} = \eta_1 = \sqrt{\frac{\mu_1}{\varepsilon_1}},\qquad z = 0:\ (\vec E_\mathrm{e} + \vec E_\mathrm{r})_\mathrm{tang} = 0\;\Rightarrow\;\Theta_\mathrm{e} = \Theta_\mathrm{r} = \Theta,\ \ \Gamma_\mathrm{TM} = 1`} />
        <Eq
          num="4.3"
          boxed
          tex={String.raw`\begin{aligned}
\vec E_\mathrm{ges} &= -2\j E_0\cos\Theta\,\sin(k_1 z\cos\Theta)\,\e^{-\j k_1 x\sin\Theta}\,\vec i_x\\
&\quad - 2E_0\sin\Theta\,\cos(k_1 z\cos\Theta)\,\e^{-\j k_1 x\sin\Theta}\,\vec i_z
\end{aligned}`}
        />
        <Eq label="Folie 48" tex={String.raw`\vec H_\mathrm{ges} = \vec H_\mathrm{e} + \vec H_\mathrm{r} = 2\frac{E_0}{\eta_1}\cos(k_1 z\cos\Theta)\,\e^{-\j k_1 x\sin\Theta}\,\vec i_y`} />
        <Prose>
          <p>
            Drei Komponenten <M>{String.raw`E_x, E_z, H_y`}</M>: In <M>z</M>-Richtung eine <strong>stehende Welle</strong> (sin bzw. cos von{" "}
            <M>{String.raw`k_1 z\cos\Theta`}</M>), in <M>x</M>-Richtung eine laufende TM-Welle (<M>{String.raw`\e^{-\j k_1 x\sin\Theta}`}</M>). Der Faktor{" "}
            <M>{String.raw`-2\j`}</M> bedeutet eine 90°-Phasenverschiebung von <M>{String.raw`E_x`}</M> gegenüber <M>{String.raw`E_z`}</M> und{" "}
            <M>{String.raw`H_y`}</M>.
          </p>
        </Prose>
        <VizCard
          title="Ideal leitende Wand: stehende Welle in z, laufende Welle in x"
          eqs={["4.3", "Folie 48"]}
          observe={[
            <>
              <M>{String.raw`e_x`}</M> verschwindet an der Wand (<M>{String.raw`E_\mathrm{tang} = 0`}</M>), <M>{String.raw`e_z`}</M> und{" "}
              <M>{String.raw`h_y`}</M> sind dort maximal. Im Profil rechts liegen die Maxima von <M>{String.raw`|E_x|`}</M> bei den Nullstellen von{" "}
              <M>{String.raw`|E_z|`}</M> und <M>{String.raw`|H_y|`}</M>.
            </>,
            <>
              Das Muster wandert nur in <M>x</M> – mit der Periode <M>{String.raw`\lambda_x = \lambda_1/\sin\Theta`}</M>. Für{" "}
              <M>{String.raw`\Theta \to 0`}</M> wird daraus eine rein stehende Welle.
            </>,
            <>
              Gestrichelte Ebenen: Dort ist <M>{String.raw`E_x = 0`}</M> für alle <M>x</M> und <M>t</M>. Eine zweite Metallplatte an dieser Stelle
              stört das Feld nicht (Folien 48a–c) – der Plattenabstand hängt von <M>\Theta</M> ab. Das ist die Idee der Parallelplattenleitung.
            </>,
          ]}
        >
          <MetalWall />
        </VizCard>
      </Section>

      {/* ------------------------------------------------------------ 4.3 */}
      <Section id="4.3" title="Die Parallelplattenleitung">
        <Prose>
          <p>
            Die Parallelplattenleitung ist ein sehr einfacher Wellenleiter. Ihr Grundmodus ist die TEM-Welle aus Kapitel 3.3 mit der
            Grenzfrequenz 0 Hz (sie leitet auch Gleichstrom).
          </p>
        </Prose>
        <Note kind="merke" title="Grundwelle (Folie 49)">
          <p>
            Unter <strong>allen</strong> ausbreitungsfähigen Wellen eines Wellenleiters gibt es stets einen Wellentyp mit der niedrigsten
            Grenzfrequenz (größten Grenzwellenlänge). Er heißt <strong>Grundwelle</strong>.
          </p>
        </Note>
        <Sub id="4.3.2" title="Die TM-Welle und die TE-Welle">
          <Prose>
            <p>
              Aus (4.3): <M>{String.raw`E_\mathrm{tang}`}</M> (<M>x</M>-Richtung) hat Nullstellen, wo <M>{String.raw`\sin(k_1 z\cos\Theta) = 0`}</M>. Legt man
              die zweite Platte in den Abstand <M>d</M>, sind nur noch bestimmte Winkel <M>{String.raw`\Theta_m`}</M> möglich. Ist der Wellenleiter
              leer, wird <M>{String.raw`k_1 \to k_0`}</M>, <M>{String.raw`\lambda_1 \to \lambda_0`}</M> (freie Wellenlänge).
            </p>
          </Prose>
          <Eq
            num="4.4"
            tex={String.raw`\frac{2\pi}{\lambda_1}z_{0m}\cos\Theta_m = m\pi\;\Rightarrow\; d = -z_{0m} = \frac{\lambda_1 m}{2\cos\Theta_m} = \frac{m}{2f\sqrt{\mu_1\varepsilon_1}\cos\Theta_m}`}
          />
          <Eq num="4.5" tex={String.raw`\lambda_x = \frac{\lambda_1}{\sin\Theta_m},\qquad k_1 \to k_0,\ \lambda_1 \to \lambda_0`} />
          <Eq num="4.6" boxed label="Hohlleiterwellenlänge" tex={String.raw`\lambda_{H,m} = \frac{\lambda_0}{\sin\Theta_m}`} />
          <Prose>
            <p>
              Bei einem Wellenleiter beschreibt die Hohlleiterwellenlänge die räumliche Periodizität in Ausbreitungsrichtung. Zu jeder
              natürlichen Zahl <M>m</M> gehört eine Welle (Wellentyp, <strong>Modus</strong>), richtigerweise sogar zwei: TE und TM (4.3.3).
            </p>
          </Prose>
          <VizCard
            title="Moden zwischen den Platten"
            eqs={["4.3", "4.4", "4.5", "4.6"]}
            observe={[
              <>
                Das Querprofil von <M>{String.raw`e_x`}</M> hat immer <M>m</M> Halbwellen zwischen den Platten – unabhängig von <M>f</M>. Die
                Frequenz bestimmt nur den Winkel <M>{String.raw`\Theta_m`}</M> und damit <M>{String.raw`\lambda_{H,m}`}</M>.
              </>,
              <>
                Senke <M>{String.raw`f/f_{G,1}`}</M> in Richtung <M>m</M>: <M>{String.raw`\Theta_m \to 0`}</M>, die Teilwellen laufen fast senkrecht
                zwischen den Platten hin und her, <M>{String.raw`\lambda_{H,m}`}</M> wächst stark. Darunter gibt es keinen reellen Winkel mehr.
              </>,
              <>
                <M>{String.raw`m = 0`}</M>: <M>{String.raw`\Theta_0 = 90^\circ`}</M>, nur <M>{String.raw`e_z`}</M> und <M>{String.raw`h_y`}</M>,
                konstant über <M>z</M> – die TEM-Grundwelle (vgl. Übung 7).
              </>,
            ]}
          >
            <ParallelPlateModes />
          </VizCard>
        </Sub>
        <Sub id="4.3.4" title="Die Grenzfrequenz">
          <Prose>
            <p>
              An der Grenze <M>{String.raw`\cos\Theta_m = 1`}</M> (<M>{String.raw`\Theta_m = 0`}</M>) passen genau <M>m</M> halbe Wellenlängen zwischen die
              Platten. Daraus folgen Grenzfrequenz und Grenzwellenlänge – und das Hochpass-Verhalten der Hohlleiterwellenlänge.
            </p>
          </Prose>
          <Eq num="4.7" tex={String.raw`d = m\frac{\lambda_0}{2}\qquad(\cos\Theta_m = 1\;\Rightarrow\;\Theta_m = 0)`} />
          <Eq num="4.8" tex={String.raw`f_{G,m} = \frac{mc}{2d}`} />
          <Eq num="4.9" tex={String.raw`\lambda_{G,m} = \frac{c}{f_{G,m}} = \frac{2d}{m}`} />
          <Eq num="4.10" tex={String.raw`\lambda_{H,m} = \frac{\lambda_0}{\sqrt{1-\left(\frac{m\lambda_0}{2d}\right)^2}}`} />
          <Eq num="4.11" boxed tex={String.raw`\lambda_{H,m} = \frac{\lambda_0}{\sqrt{1-\left(\frac{\lambda_0}{\lambda_{G,m}}\right)^2}},\qquad \sin\Theta_m = \frac{\lambda_0}{\lambda_{H,m}} = \sqrt{1-\left(\frac{m\lambda_0}{2d}\right)^2}`} />
          <VizCard
            title="Grenzfrequenz und Hohlleiterwellenlänge: Hochpass-Verhalten"
            eqs={["4.8", "4.9", "4.11"]}
            observe={[
              <>
                Jeder Modus <M>{String.raw`m \geq 1`}</M> ist erst oberhalb von <M>{String.raw`f_{G,m} = mc/(2d)`}</M> ausbreitungsfähig. Nur die
                TEM-Welle läuft bei jeder Frequenz.
              </>,
              <>
                Knapp oberhalb von <M>{String.raw`f_{G,m}`}</M> ist <M>{String.raw`\lambda_{H,m} \gg \lambda_0`}</M>; für{" "}
                <M>{String.raw`f \gg f_{G,m}`}</M> nähert sich <M>{String.raw`\lambda_{H,m}`}</M> der freien Wellenlänge <M>{String.raw`\lambda_0`}</M>.
              </>,
              <>
                Größeres <M>d</M> → niedrigere Grenzfrequenzen → mehr Moden gleichzeitig ausbreitungsfähig. Kontrolle:{" "}
                <M>{String.raw`d = 15\,\mathrm{mm}`}</M> ergibt <M>{String.raw`f_{G,1} \approx 10\,\mathrm{GHz}`}</M>,{" "}
                <M>{String.raw`\lambda_{G,1} = 30\,\mathrm{mm}`}</M>.
              </>,
            ]}
          >
            <CutoffPlot />
          </VizCard>
        </Sub>
      </Section>

      <Selbsttest />
    </ChapterShell>
  );
}
