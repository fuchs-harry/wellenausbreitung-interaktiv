import type { Metadata } from "next";
import { ChapterShell, Note, Prose, Questions, Section, Sub, VizCard } from "@/components/course/Course";
import { Eq, M } from "@/components/math/Tex";
import { chapter } from "@/lib/chapters";
import { ChargeRelaxation } from "@/components/chapters/k2/ChargeRelaxation";
import { LossAngle } from "@/components/chapters/k2/LossAngle";
import { PoyntingBalance } from "@/components/chapters/k2/PoyntingBalance";
import { PhasorAverage } from "@/components/chapters/k2/PhasorAverage";
import { BoundaryConditions } from "@/components/chapters/k2/BoundaryConditions";
import { WaveFunctions } from "@/components/chapters/k2/WaveFunctions";
import { SeparationMap } from "@/components/chapters/k2/SeparationMap";

export const metadata: Metadata = { title: `Kapitel 2 · ${chapter(2).title}` };

const toc = [
  { id: "2.1", title: "Ladungskontinuität" },
  { id: "2.2", title: "Maxwellsche Gleichungen" },
  { id: "2.2.2", title: "Effektive Ladungsfreiheit" },
  { id: "2.2.3", title: "Komplexe Schreibweise" },
  { id: "2.3", title: "Poyntingscher Satz" },
  { id: "2.3.2", title: "Komplexer Poyntingvektor" },
  { id: "2.4", title: "Randbedingungen" },
  { id: "2.5", title: "Lösung der Wellengleichung" },
  { id: "2.5.2", title: "Separationsansatz" },
];

export default function Page() {
  return (
    <ChapterShell
      n={2}
      toc={toc}
      intro={
        <p>
          Die Grundgleichungen sind das Werkzeug für alle weiteren Kapitel: Maxwellgleichungen, Hilfsgleichungen, komplexe
          Schreibweise, Energiebilanz und Randbedingungen. Achtung Notation: Im Skriptum heißt die Stromdichte{" "}
          <M>{String.raw`\vec S`}</M>, der Poyntingvektor <M>{String.raw`\vec P(t)`}</M> und der komplexe Poyntingvektor{" "}
          <M>{String.raw`\vec T`}</M>. „Folie N“ bezeichnet die Seite N der Kapitel-2-Folien (WS 2026/27).
        </p>
      }
    >
      {/* ------------------------------------------------------------ 2.1 */}
      <Section id="2.1" title="Ladungskontinuität">
        <Prose>
          <p>
            Die quasistationären Gleichungen nach Faraday und Ampère enthalten im Durchflutungssatz nur die Stromdichte{" "}
            <M>{String.raw`\vec S`}</M>. Bildet man davon die Divergenz, folgt wegen{" "}
            <M>{String.raw`\vec\nabla\cdot(\vec\nabla\times\vec H)\equiv 0`}</M> sofort{" "}
            <M>{String.raw`\vec\nabla\cdot\vec S = 0`}</M> — das widerspricht aber der Ladungsbilanz (2.5) und ist „für schnelle
            Vorgänge nicht mehr haltbar“. Maxwell ergänzte deshalb den Verschiebungsstrom <M>{String.raw`\partial\vec D/\partial t`}</M>.
          </p>
        </Prose>
        <Eq
          num="2.1–2.4"
          label="quasistationär"
          tex={String.raw`\vec\nabla\cdot\vec D=\rho,\qquad \vec\nabla\cdot\vec B=0,\qquad \vec\nabla\times\vec E=-\frac{\partial}{\partial t}\vec B,\qquad \vec\nabla\times\vec H=\vec S`}
        />
        <Eq num="2.5" tex={String.raw`\vec\nabla\cdot\vec S=\lim_{\mathcal V\to 0}\frac{1}{\mathcal V}\oint_\Sigma \vec S\cdot\dd\vec F=-\frac{\partial}{\partial t}\rho`} />
        <Eq
          label="Maxwell 1873 (Folie 2)"
          tex={String.raw`\vec\nabla\times\vec H=\vec S+\frac{\partial}{\partial t}\vec D\;\;\Rightarrow\;\; \vec\nabla\cdot\vec S=-\frac{\partial}{\partial t}(\vec\nabla\cdot\vec D)=-\frac{\partial}{\partial t}\rho`}
        />
        <Eq num="2.6" boxed label="Kontinuitätsgleichung" tex={String.raw`\vec\nabla\cdot\vec S+\frac{\partial}{\partial t}\rho=0`} />
        <Note kind="hinweis" title="Übungsbeispiel 2">
          Umgekehrt folgen die beiden Divergenzgleichungen aus den Rotorgleichungen und (2.6): Die Divergenz des
          Durchflutungssatzes gibt <M>{String.raw`0=\vec\nabla\cdot\vec S+\frac{\partial}{\partial t}\vec\nabla\cdot\vec D`}</M>, mit
          (2.6) also <M>{String.raw`\frac{\partial}{\partial t}\rho=\frac{\partial}{\partial t}\vec\nabla\cdot\vec D`}</M>; die
          Divergenz des Induktionsgesetzes gibt <M>{String.raw`\frac{\partial}{\partial t}\vec\nabla\cdot\vec B=0`}</M>. Für
          zeitlich veränderliche Felder erhält man so (2.7a) und (2.7b). (Die Übung verwendet noch die alte Nummerierung
          (2.7)–(2.10).)
        </Note>
      </Section>

      {/* ------------------------------------------------------------ 2.2 */}
      <Section id="2.2" title="Maxwellsche Gleichungen">
        <Prose>
          <p>
            Die differentielle Form gilt in jedem Punkt <M>{String.raw`(x,y,z,t)`}</M>, die integrale Form für Räume. Der Satz von
            Gauß verknüpft Quellen mit dem Fluss durch eine geschlossene Hülle <M>{String.raw`\Sigma`}</M>, der Satz von Stokes
            Wirbel mit der Zirkulation entlang einer Randkurve.
          </p>
        </Prose>
        <Eq
          num="2.7a–d"
          label="Differentielle Form"
          tex={String.raw`\vec\nabla\cdot\vec D=\rho,\qquad \vec\nabla\cdot\vec B=0,\qquad \vec\nabla\times\vec E=-\frac{\partial}{\partial t}\vec B,\qquad \vec\nabla\times\vec H=\vec S+\frac{\partial}{\partial t}\vec D`}
        />
        <Eq
          num="2.8a–d"
          label="Integrale Form (Gauß, Stokes)"
          tex={String.raw`\begin{aligned}\int_\Sigma\vec D\cdot\dd\vec F&=\int_\tau\rho\,\dd V, & \int_\Sigma\vec B\cdot\dd\vec F&=0,\\ \oint\vec E\cdot\dd\vec l&=-\frac{\partial}{\partial t}\int_\Sigma\vec B\cdot\dd\vec F, & \oint\vec H\cdot\dd\vec l&=\int_\Sigma\vec S\cdot\dd\vec F+\frac{\partial}{\partial t}\int_\Sigma\vec D\cdot\dd\vec F\end{aligned}`}
        />

        <Sub id="2.2.1" title="Hilfsgleichungen">
          <Eq num="2.15" label="Kraftgleichung (elektrostatische Kraft + Lorentz-Kraft)" tex={String.raw`\vec F=q\big(\vec E+\vec v\times\vec B\big)`} />
          <Eq num="2.16" label="Leitungsstromdichte (lokales Ohmsches Gesetz)" tex={String.raw`\vec S=\sigma\vec E`} />
          <Eq
            label="Konvektionsstromdichte, Flussdichten (isotrop, linear, homogen)"
            tex={String.raw`\vec S=\rho\vec v,\qquad \vec D=\varepsilon\vec E=\varepsilon_r\varepsilon_0\vec E,\qquad \vec B=\mu\vec H=\mu_r\mu_0\vec H`}
          />
        </Sub>

        <Sub id="2.2.2" title="Effektive Ladungsfreiheit">
          <Prose>
            <p>
              Setzt man das Ohmsche Gesetz (2.16) und <M>{String.raw`\vec D=\varepsilon\vec E`}</M> in die Kontinuitätsgleichung
              (2.6) ein, erhält man eine Differentialgleichung erster Ordnung für die Raumladung. Eine anfangs vorhandene Ladung
              klingt exponentiell ab — mit der dielektrischen Relaxationszeit <M>{String.raw`\tau_D=\varepsilon/\sigma`}</M>.
              Betrachtet man Zeiten, die groß gegen <M>{String.raw`\tau_D`}</M> sind, ist das Medium effektiv ladungsfrei.
            </p>
          </Prose>
          <Eq
            label="Folie 6"
            tex={String.raw`-\frac{\partial}{\partial t}\rho=\vec\nabla\cdot\vec S=\vec\nabla\cdot(\sigma\vec E)=\vec\nabla\cdot\Big(\frac{\sigma}{\varepsilon}\vec D\Big)=\frac{\sigma}{\varepsilon}\vec\nabla\cdot\vec D=\frac{\sigma}{\varepsilon}\rho\quad\Rightarrow\quad \frac{\partial}{\partial t}\rho(\vec r,t)+\frac{\sigma}{\varepsilon}\rho(\vec r,t)=0`}
          />
          <Eq label="Lösungsansatz und dielektrische Relaxationszeit" boxed tex={String.raw`\rho(\vec r,t)=\rho_0(\vec r)\,\e^{-\frac{\sigma}{\varepsilon}t},\qquad \tau_D=\frac{\varepsilon}{\sigma},\qquad \text{effektive Ladungsfreiheit: }\vec\nabla\cdot\vec E=0`} />
          <VizCard
            title="Abklingen freier Ladungen"
            eqs={["2.6", "2.16", "Folie 6", "Folie 7"]}
            caption={
              <>
                <M>{String.raw`\rho(t)/\rho_0=\e^{-t/\tau_D}`}</M> für die Metalle der Tabelle auf Folie 7 (mit{" "}
                <M>{String.raw`\varepsilon=\varepsilon_0`}</M> wie in der Notiz „Kupfer: <M>{String.raw`\tau_D\approx 10^{-19}`}</M> s“)
                und für ein frei wählbares Medium. Die Linie 1/f markiert die Periodendauer eines Signals der Frequenz f.
              </>
            }
            observe={[
              "Im Überblick fallen alle vier Metalle bei etwa 10⁻¹⁹ s auf null — die Kurven liegen übereinander. Der Zoom trennt sie: Silber (größtes σ) ist am schnellsten, Aluminium am langsamsten.",
              <>
                Schiebe die Linie 1/f bis 10¹⁵ Hz: Selbst dann ist die Periode noch einige tausend Mal länger als{" "}
                <M>{String.raw`\tau_D`}</M> von Kupfer — ein guter Leiter ist für alle technischen Frequenzen effektiv ladungsfrei.
              </>,
              <>
                Verringere σ des eigenen Mediums: <M>{String.raw`\tau_D=\varepsilon/\sigma`}</M> wächst umgekehrt proportional; bei σ =
                10⁻¹² S/m dauert das Abklingen Sekunden bis Minuten.
              </>,
              <>
                Bei <M>{String.raw`t=\tau_D`}</M> ist die Ladung auf 1/e ≈ 37 % abgeklungen (Marker).
              </>,
            ]}
          >
            <ChargeRelaxation />
          </VizCard>
          <Note kind="hinweis" title="Notiz auf Folie 6">
            „Das elektrische Feld ist in guten Leitern quellenfrei. Es ist auch wirbelfrei. Wer kennt die Lenzsche Regel? Gibt es
            überhaupt Felder in guten Leitern?“
          </Note>
        </Sub>

        <Sub id="2.2.3" title="Komplexe Schreibweise">
          <Prose>
            <p>
              Für sinusförmige (harmonische) Vorgänge rechnet man mit komplexen Amplituden (Phasoren). Der physikalische
              Momentanwert ist der Realteil des mit <M>{String.raw`\e^{\j\omega t}`}</M> rotierenden Zeigers. Aus der Zeitableitung
              wird ein Faktor <M>{String.raw`\j\omega`}</M>; dadurch lassen sich Leitungs- und Verschiebungsstrom zu einer
              komplexen Dielektrizitätskonstante <M>{String.raw`\delta`}</M> zusammenfassen. Ihr Verlustwinkel{" "}
              <M>{String.raw`\theta`}</M> sagt, welcher der beiden Ströme überwiegt.
            </p>
          </Prose>
          <Eq
            label="Folie 8"
            tex={String.raw`\vec E(x,y,z,t)=\vec E(\vec r,t)=\Re\{\vec E(\vec r)\,\e^{\j\omega t}\}=\frac12\Big(\vec E(\vec r)\,\e^{\j\omega t}+\vec E^*(\vec r)\,\e^{-\j\omega t}\Big)`}
          />
          <Eq label="Beispiel (Folie 8)" tex={String.raw`\vec\nabla\times\vec H=\vec S+\j\omega\vec D=\sigma\vec E+\j\omega\varepsilon\vec E=\j\omega\delta\vec E`} />
          <Eq
            boxed
            label="komplexe Dielektrizitätskonstante und Verlustwinkel (Folie 8)"
            tex={String.raw`\delta=\varepsilon'-\j\varepsilon'',\qquad \delta=\varepsilon+\frac{\sigma}{\j\omega}=\varepsilon-\j\frac{\sigma}{\omega},\qquad \tan\theta=\frac{\varepsilon''}{\varepsilon'}=\frac{\sigma}{\omega\varepsilon}`}
          />
          <VizCard
            title="Leitungs- und Verschiebungsstrom, Verlustwinkel"
            eqs={["2.16", "Folie 8"]}
            caption={
              <>
                Links: Zeigerdiagramm der Stromdichten für einen reellen Feldzeiger <M>{String.raw`\vec E`}</M> (Summe auf
                konstante Länge normiert). Rechts: <M>{String.raw`\tan\theta=\sigma/(\omega\varepsilon)`}</M> über der Frequenz,
                gestrichelt Kupfer zum Vergleich.
              </>
            }
            observe={[
              "Ausgangswerte: tan θ ≈ 0,18 — der Verschiebungsstrom jωεE überwiegt. Erhöhe σ, bis beide Zeiger gleich lang sind: dann ist θ = 45° und die Kurve schneidet tan θ = 1.",
              "tan θ fällt mit 1/ω: Dasselbe Medium verhält sich bei tiefen Frequenzen leiterähnlich (σE dominiert), bei hohen dielektrikumähnlich.",
              "„Kupfer“: tan θ bleibt bis weit über 10¹⁵ Hz größer als 1 — σ = ωε₀ würde erst bei rund 10¹⁸ Hz erreicht.",
              "Der Summenzeiger jωδE = ∇×H ist um genau θ gegen die imaginäre Achse gedreht.",
            ]}
          >
            <LossAngle />
          </VizCard>
          <Prose>
            <p>Mit Ladungsfreiheit und <M>{String.raw`\delta`}</M> werden die Maxwellgleichungen für harmonische Vorgänge besonders symmetrisch:</p>
          </Prose>
          <Eq
            num="2.17a–d"
            boxed
            label="Maxwellgleichungen für harmonische Vorgänge"
            tex={String.raw`\vec\nabla\cdot\vec E=0,\qquad \vec\nabla\cdot\vec H=0,\qquad \vec\nabla\times\vec E=-\j\omega\mu\vec H,\qquad \vec\nabla\times\vec H=\j\omega\delta\vec E`}
          />
          <Note kind="merke">
            „Ladungsfreiheit — wo sind die Ladungen?“ (Notiz Folie 8): Nach 2.2.2 sind sie nach wenigen <M>{String.raw`\tau_D`}</M>{" "}
            abgeklungen; für harmonische Vorgänge steckt der Leitungsstrom in <M>{String.raw`\delta`}</M>.
          </Note>
        </Sub>
      </Section>

      {/* ------------------------------------------------------------ 2.3 */}
      <Section id="2.3" title="Poyntingscher Satz">
        <Sub id="2.3.1" title="Energiebilanz">
          <Prose>
            <p>
              In reeller Schreibweise multipliziert man die beiden Rotorgleichungen mit <M>{String.raw`-\vec H(t)`}</M> bzw.{" "}
              <M>{String.raw`-\vec E(t)`}</M> und addiert. Mit dem Poyntingvektor (2.21) entsteht eine Bilanz in jedem Punkt
              (2.22); integriert über ein Volumen und mit dem Satz von Gauß (2.26) wird daraus der Satz von Poynting (2.27):
              Abnahme der elektromagnetischen Energie = Abstrahlung + Dissipation.
            </p>
          </Prose>
          <Eq num="2.21" tex={String.raw`\vec P(t)=\vec E(t)\times\vec H(t)`} label="Poyntingvektor" />
          <Eq
            num="2.22"
            tex={String.raw`\vec\nabla\cdot\vec P(t)=-\sigma\,\vec E(t)\cdot\vec E(t)-\frac{\partial}{\partial t}\Big(\frac{\varepsilon}{2}\vec E(t)\cdot\vec E(t)+\frac{\mu}{2}\vec H(t)\cdot\vec H(t)\Big)`}
          />
          <Eq
            num="2.23–2.25"
            tex={String.raw`w_e(t)=\frac{\varepsilon}{2}\vec E^2(t),\qquad w_m(t)=\frac{\mu}{2}\vec H^2(t),\qquad p_v(t)=\sigma\vec E^2(t)`}
          />
          <Eq num="2.26" tex={String.raw`\int_{\mathcal V}\vec\nabla\cdot\vec P(t)\,\dd V=\oint_\Sigma\vec P(t)\cdot\dd\vec F`} />
          <Eq
            num="2.27"
            boxed
            label="Satz von Poynting"
            tex={String.raw`-\frac{\partial}{\partial t}\int_{\mathcal V}\big(w_e(t)+w_m(t)\big)\dd V=\oint_\Sigma\vec P(t)\cdot\dd\vec F+\int_{\mathcal V}p_v(t)\,\dd V`}
          />
          <Prose>
            <p>
              Für die Visualisierung braucht man ein Feld, das die Maxwellgleichungen exakt erfüllt. Wir nehmen die einfachste
              Lösung aus Abschnitt 2.5: <M>{String.raw`\vec E=\vec e_x E_0\,\e^{-\j k z}`}</M> mit{" "}
              <M>{String.raw`k=\omega\sqrt{\mu\delta}`}</M> (2.35, 2.38 mit <M>{String.raw`k_x=k_y=0`}</M>); <M>{String.raw`H_y`}</M>{" "}
              folgt aus (2.43). Betrachtet wird eine Scheibe <M>{String.raw`z_1\le z\le z_2`}</M> mit 1 m² Querschnitt, auf der
              Hüllfläche zählen nur die Stirnflächen: <M>{String.raw`\oint\vec P\cdot\dd\vec F=P_z(z_2)-P_z(z_1)`}</M>.
            </p>
          </Prose>
          <VizCard
            title="Energiebilanz eines Volumens"
            eqs={["2.21", "2.23", "2.24", "2.25", "2.26", "2.27"]}
            caption="Oben: Momentanwerte entlang z, das Volumen ist schattiert, die Pfeile zeigen den momentanen Poyntingvektor an den Stirnflächen. Unten: die drei Terme von (2.27) über eine Periode; der Punkt markiert den aktuellen Zeitpunkt."
            observe={[
              "Die gestrichelte Summe „Abstrahlung + Dissipation“ liegt zu jedem Zeitpunkt exakt auf der Kurve „Abnahme“ — das ist Gl. (2.27).",
              "σ = 0: keine Dissipation; Energie strömt abwechselnd hinein und hinaus, im Zeitmittel ist der Fluss durch die Hülle null.",
              "σ > 0: Das Zeitmittel des Flusses wird negativ (netto strömt Leistung hinein) und ist genauso groß wie die mittlere Dissipation; die mittlere Abnahme ist null.",
              "Mit wachsendem σ wird die Welle entlang z schwächer — die Wärme im Volumen wird aus dem einströmenden Poyntingvektor gedeckt.",
            ]}
          >
            <PoyntingBalance />
          </VizCard>
        </Sub>

        <Sub id="2.3.2" title="Komplexe Schreibweise des Poyntingvektors">
          <Prose>
            <p>
              Produkte von Zeitfunktionen enthalten neben einem konstanten Anteil Terme mit <M>{String.raw`\e^{\pm 2\j\omega t}`}</M>.
              Bei der zeitlichen Mittelung über eine Periode fallen diese weg — übrig bleiben die Ausdrücke mit{" "}
              <M>{String.raw`\vec E\cdot\vec E^*=|\vec E|^2`}</M>. Für den Leistungsfluss führt das auf den komplexen
              Poyntingvektor <M>{String.raw`\vec T`}</M>; sein Realteil ist die Wirk-, sein Imaginärteil die
              Blindleistungsflussdichte.
            </p>
          </Prose>
          <Eq
            label="Folie 11"
            tex={String.raw`\vec E(t)\cdot\vec E(t)=\frac14\Big(\vec E\cdot\vec E\,\e^{2\j\omega t}+2\vec E\cdot\vec E^*+\vec E^*\cdot\vec E^*\,\e^{-2\j\omega t}\Big)`}
          />
          <Eq
            label="Zeitliche Mittelung über eine Periode (Folie 11)"
            tex={String.raw`\overline{\vec E(t)\cdot\vec E(t)}=\frac12|\vec E|^2,\quad \overline{w_e(t)}=\frac{\varepsilon}{4}|\vec E|^2,\quad \overline{w_m(t)}=\frac{\mu}{4}|\vec H|^2,\quad \overline{p_v(t)}=\frac{\sigma}{2}|\vec E|^2`}
          />
          <Eq num="2.28" boxed label="komplexer Poyntingvektor" tex={String.raw`\vec T=\frac12\vec E\times\vec H^*=\vec T_w+\j\vec T_b`} />
          <VizCard
            title="Zeiger, Momentanwert und Zeitmittel"
            eqs={["Folie 8", "2.21", "2.28", "Folie 11"]}
            caption={
              <>
                <M>{String.raw`E_x=1`}</M>, <M>{String.raw`H_y=\e^{-\j\varphi}`}</M> (normiert). Links rotieren die Zeiger in der
                komplexen Ebene, rechts die Zeitfunktionen und <M>{String.raw`P_z(t)=E_x(t)H_y(t)`}</M> mit{" "}
                <M>{String.raw`T_w=\Re\{T_z\}`}</M>.
              </>
            }
            observe={[
              <>
                Der Momentanwert ist die Projektion des rotierenden Zeigers auf die reelle Achse. Der konjugierte Zeiger dreht
                gegenläufig und hat dieselbe Projektion — deshalb ist{" "}
                <M>{String.raw`\frac12(E\,\e^{\j\omega t}+E^*\e^{-\j\omega t})`}</M> reell.
              </>,
              <>
                <M>{String.raw`P_z(t)`}</M> schwingt mit der doppelten Frequenz um sein Zeitmittel <M>{String.raw`T_w`}</M>: Die Terme mit{" "}
                <M>{String.raw`\e^{\pm 2\j\omega t}`}</M> mitteln sich weg.
              </>,
              <>
                φ = 0: <M>{String.raw`P_z(t)\ge 0`}</M>, <M>{String.raw`T_w=\frac12`}</M>, <M>{String.raw`T_b=0`}</M> — dasselbe wie{" "}
                <M>{String.raw`\vec E(t)\cdot\vec E(t)`}</M> mit Mittelwert <M>{String.raw`\frac12|\vec E|^2`}</M>. Bei φ = 90° ist{" "}
                <M>{String.raw`T_w=0`}</M>: reine Blindleistung, die Energie pendelt nur hin und her.
              </>,
              <>
                Das numerisch berechnete Zeitmittel stimmt für jede Phase mit <M>{String.raw`\Re\{T_z\}`}</M> überein.
              </>,
            ]}
          >
            <PhasorAverage />
          </VizCard>
        </Sub>
      </Section>

      {/* ------------------------------------------------------------ 2.4 */}
      <Section id="2.4" title="Randbedingungen">
        <Prose>
          <p>
            Randbedingungen sind Stetigkeitsbedingungen für die Feldkomponenten; man erhält sie aus der Integralform (2.8).
            Ein flacher Umlauf über die Grenzfläche (Stokes, Fläche gegen null) liefert die Tangentialkomponenten, eine flache
            Dose (Gauß) die Normalkomponenten. Im Dielektrikum gibt es keine Flächenstromdichte (<M>{String.raw`\vec K=0`}</M>),
            eine Flächenladung <M>{String.raw`\rho_S`}</M> ist möglich.
          </p>
        </Prose>
        <Eq
          label="Stokes (Folie 12)"
          tex={String.raw`\oint\vec E\cdot\dd\vec l=(E_{t1}-E_{t2})\Delta l=-\frac{\partial}{\partial t}\int_F\vec B\cdot\dd\vec F\;\to\;0\quad(|\vec B|\text{ endlich, Fläche gegen null})`}
        />
        <Eq num="2.29–2.30" boxed label="Stetigkeit der Tangentialkomponenten" tex={String.raw`E_{t1}=E_{t2},\qquad H_{t1}=H_{t2}`} />
        <Eq num="2.31" boxed label="Sprung der Normalkomponente von D" tex={String.raw`D_{n1}-D_{n2}=\rho_S\;\;\rightarrow\;\;\varepsilon_1E_{n1}-\varepsilon_2E_{n2}=\rho_S`} />
        <Eq num="2.32" boxed label="Stetigkeit der Normalkomponente von B" tex={String.raw`B_{n1}=B_{n2}\;\;\rightarrow\;\;\mu_1H_{n1}=\mu_2H_{n2}`} />
        <VizCard
          title="Feldvektoren an der Grenzfläche zweier Dielektrika"
          eqs={["2.29", "2.30", "2.31", "2.32"]}
          caption="Das Feld in Medium 1 ist vorgegeben (Betrag 1, Winkel α₁ zur Normalen n), das Feld in Medium 2 folgt allein aus den Stetigkeitsbedingungen. Gestrichelt: Zerlegung in Normal- (senkrecht) und Tangentialkomponente (waagrecht)."
          observe={[
            "Ansicht „Feldstärke E“: Die waagrechten (tangentialen) Komponenten oben und unten sind gleich lang; die Normalkomponente ändert sich im Verhältnis ε₁/ε₂.",
            "Ansicht „Flussdichte D“: Jetzt ist die Normalkomponente stetig und die Tangentialkomponente springt.",
            <>
              Mit <M>{String.raw`\rho_S\neq 0`}</M> springt auch <M>{String.raw`D_n`}</M> — um genau <M>{String.raw`\rho_S`}</M> (2.31).
            </>,
            "Magnetisch gilt dasselbe Bild mit H, B und µ (2.30, 2.32); eine magnetische Flächenladung gibt es nicht.",
          ]}
        >
          <BoundaryConditions />
        </VizCard>

        <Sub id="2.4.2" title="Grenzfläche zwischen Dielektrikum und idealem Leiter">
          <Prose>
            <p>
              Im Inneren eines idealen Leiters gibt es kein (Wechsel-)Feld <M>{String.raw`\vec E`}</M>, <M>{String.raw`\vec H`}</M>.
              Alle Bedingungen betreffen daher nur die Komponenten in Medium 1 (Dielektrikum); der Sprung der
              Tangentialkomponente von <M>{String.raw`\vec H`}</M> wird von der Flächenstromdichte{" "}
              <M>{String.raw`K=H_{t1}=Sd_1`}</M> getragen.
            </p>
          </Prose>
          <Eq
            label="Folie 16"
            tex={String.raw`\vec n\cdot\vec D_1=\rho_S,\qquad \vec n\cdot\vec B_1=0,\qquad \vec n\times\vec E_1=\vec 0,\qquad \vec n\times\vec H_1=\vec K`}
          />
        </Sub>
        <Sub id="2.4.3" title="Allgemeine Grenzfläche">
          <Eq
            label="Folie 16"
            tex={String.raw`\vec n\cdot(\vec D_1-\vec D_2)=\rho_S,\qquad \vec n\cdot(\vec B_1-\vec B_2)=0,\qquad \vec n\times(\vec E_1-\vec E_2)=\vec 0,\qquad \vec n\times(\vec H_1-\vec H_2)=\vec K`}
          />
        </Sub>
        <Sub id="2.4.4" title="Sommerfeldsche Ausstrahlungsbedingung">
          <Prose>
            <p>
              Zusätzlich zu den Randbedingungen an Grenzflächen braucht man (in Kapitel 11) eine Bedingung im unendlich fernen
              Punkt: Wellen, die ins Unendliche ausstrahlen, werden dort vollkommen absorbiert — der unendlich ferne Punkt
              reflektiert keine Wellen (Folie 17).
            </p>
          </Prose>
        </Sub>
      </Section>

      {/* ------------------------------------------------------------ 2.5 */}
      <Section id="2.5" title="Lösung der Wellengleichung in kartesischen Koordinaten">
        <Sub id="2.5.1" title="Die Wellengleichung">
          <Prose>
            <p>
              Im homogenen, isotropen, linearen, zeitinvarianten und quellenfreien Medium folgt aus Induktionsgesetz und
              Durchflutungssatz mit <M>{String.raw`\vec\nabla\times(\vec\nabla\times\vec E)=\vec\nabla(\vec\nabla\cdot\vec E)-\nabla^2\vec E`}</M>{" "}
              und <M>{String.raw`\vec\nabla\cdot\vec E=0`}</M> die homogene Wellengleichung. Für harmonische Vorgänge fasst{" "}
              <M>{String.raw`\delta=\varepsilon-\j\sigma/\omega`}</M> beide Verlustterme zusammen.
            </p>
          </Prose>
          <Eq
            label="Folie 18"
            tex={String.raw`\nabla^2\vec E-\mu\varepsilon\frac{\partial^2}{\partial t^2}\vec E-\mu\sigma\frac{\partial}{\partial t}\vec E=\vec 0,\qquad \nabla^2\vec E+(\omega^2\mu\varepsilon-\j\omega\mu\sigma)\vec E=\vec 0`}
          />
          <Eq boxed label="Helmholtz-Gleichung (Folie 18/19, dort als (2.24) der 15. Auflage)" tex={String.raw`\nabla^2\vec E+\omega^2\mu\delta\vec E=\vec 0,\qquad \nabla^2\vec H+\omega^2\mu\delta\vec H=\vec 0`} />
          <Prose>
            <p>
              Der naheliegende Ansatz <M>{String.raw`\vec E=\vec a\,\Psi`}</M> (2.A) verletzt im Allgemeinen die Quellenfreiheit;
              quellenfreie Lösungen erhält man als reines Wirbelfeld <M>{String.raw`\vec\nabla\times(\vec a\,\Psi)`}</M> (2.B) und{" "}
              <M>{String.raw`\vec\nabla\times(\vec\nabla\times(\vec a\,\Psi))`}</M> (2.C), wobei <M>{String.raw`\Psi`}</M> die
              skalare Helmholtz-Gleichung erfüllt (Folien 19–20).
            </p>
          </Prose>
        </Sub>

        <Sub id="2.5.2" title="Der Separationsansatz">
          <Prose>
            <p>
              <M>{String.raw`\Psi`}</M> steht für irgendeine Feldgröße. Mit dem Produktansatz{" "}
              <M>{String.raw`\Psi=X(x)\,Y(y)\,Z(z)`}</M> zerfällt die Helmholtz-Gleichung in drei gewöhnliche
              Differentialgleichungen; jeder Summand in (2.36) muss für sich konstant sein. Die Konstanten sind über die
              Separationsbedingung (2.37) an die Wellenzahl gekoppelt. Lösungen sind <M>{String.raw`\sin`}</M>,{" "}
              <M>{String.raw`\cos`}</M> und <M>{String.raw`\e^{\pm\j k_x x}`}</M>; welche physikalische Bedeutung sie haben,
              hängt davon ab, ob die Wellenzahl reell, imaginär oder komplex ist.
            </p>
          </Prose>
          <Eq num="2.34" tex={String.raw`\nabla^2\Psi+\omega^2\mu\delta\Psi=0,\qquad \nabla^2=\frac{\partial^2}{\partial x^2}+\frac{\partial^2}{\partial y^2}+\frac{\partial^2}{\partial z^2}`} />
          <Eq num="2.35" label="Wellenzahl" tex={String.raw`k=\omega\sqrt{\mu\delta}=\frac{2\pi}{\lambda}\quad(\text{für reelles }k)`} />
          <Eq
            num="2.36"
            tex={String.raw`\frac{1}{X(x)}\frac{\partial^2}{\partial x^2}X(x)+\frac{1}{Y(y)}\frac{\partial^2}{\partial y^2}Y(y)+\frac{1}{Z(z)}\frac{\partial^2}{\partial z^2}Z(z)+k^2=0`}
          />
          <Eq num="2.37" boxed label="Separationsbedingung" tex={String.raw`k_x^2+k_y^2+k_z^2=k^2=\omega^2\mu\delta`} />
          <Eq
            num="2.38"
            tex={String.raw`\Psi(x,y,z)=f(k_xx)\,g(k_yy)\,h(k_zz),\quad \hat f(k_xx)\in\{\sin(k_xx),\cos(k_xx),\e^{+\j k_xx},\e^{-\j k_xx}\},\quad \tilde\Psi=\e^{-\j k_xx}\e^{-\j k_yy}\e^{-\j k_zz}`}
          />
          <Eq label="Folie 24" tex={String.raw`\j k_z=\alpha+\j\beta\quad\Rightarrow\quad k_z=\beta-\j\alpha`} />
          <VizCard
            title="Lösungsfunktionen der Tabelle auf Folie 24"
            eqs={["2.38", "Folie 24"]}
            caption={
              <>
                Animiert wird der Momentanwert <M>{String.raw`\Re\{h(k_zz)\,\e^{\j\omega t}\}`}</M> für die vier Funktionen der
                Tabelle auf Folie 24, gestrichelt die zeitunabhängige Hüllkurve <M>{String.raw`\pm|h(k_zz)|`}</M>.
              </>
            }
            observe={[
              <>
                <M>{String.raw`k_z`}</M> reell, <M>{String.raw`\e^{-\j k_zz}`}</M>: konstante Hüllkurve, die Welle wandert nach +z; mit{" "}
                <M>{String.raw`\e^{+\j k_zz}`}</M> nach −z.
              </>,
              <>
                <M>{String.raw`k_z`}</M> imaginär: keine Wanderbewegung mehr — das Feld schwingt überall gleichphasig und klingt ab bzw. an
                (evaneszent).
              </>,
              <>
                sin/cos mit reellem <M>{String.raw`k_z`}</M>: stehende Welle mit festen Nullstellen bei{" "}
                <M>{String.raw`k_zz=n\pi`}</M> bzw. <M>{String.raw`(n+\frac12)\pi`}</M>.
              </>,
              <>
                <M>{String.raw`k_z`}</M> komplex: gedämpfte Welle; bei sin/cos sieht man zwei gegenläufige gedämpfte Wellen (die Hüllkurve
                hat keine echten Nullstellen mehr).
              </>,
            ]}
          >
            <WaveFunctions />
          </VizCard>
          <Prose>
            <p>
              Die Separationsbedingung entscheidet, welcher Fall eintritt. Im verlustfreien Medium (<M>{String.raw`\sigma=0`}</M>,
              also <M>{String.raw`\delta=\varepsilon`}</M> und <M>{String.raw`k`}</M> reell) ist{" "}
              <M>{String.raw`k_z^2=k^2-k_x^2`}</M> (mit <M>{String.raw`k_y=0`}</M>). Solange <M>{String.raw`k_x<k`}</M>, ist{" "}
              <M>{String.raw`k_z`}</M> reell; wird <M>{String.raw`k_x>k`}</M>, wird <M>{String.raw`k_z`}</M> imaginär und das
              Feld klingt in z-Richtung ab.
            </p>
          </Prose>
          <VizCard
            title="Separationsbedingung in der x-z-Ebene"
            eqs={["2.35", "2.37", "2.38", "Folie 24"]}
            caption={
              <>
                Momentanwert <M>{String.raw`\Re\{\tilde\Psi\,\e^{\j\omega t}\}`}</M> mit{" "}
                <M>{String.raw`\tilde\Psi=\e^{-\j k_xx}\e^{-\j k_zz}`}</M>; Längen in Einheiten von{" "}
                <M>{String.raw`\lambda=2\pi/k`}</M>. Bei imaginärem <M>{String.raw`k_z`}</M> wird der abklingende Zweig{" "}
                <M>{String.raw`k_z=-\j\alpha`}</M> gewählt (Folie 24).
              </>
            }
            observe={[
              <>
                <M>{String.raw`k_x=0`}</M>: Die Welle läuft in z-Richtung. Vergrößere <M>{String.raw`k_x`}</M>: Die Ausbreitungsrichtung
                kippt, <M>{String.raw`k_z`}</M> wird kleiner, <M>{String.raw`k_x^2+k_z^2`}</M> bleibt gleich <M>{String.raw`k^2`}</M>.
              </>,
              <>
                <M>{String.raw`k_x=k`}</M>: <M>{String.raw`k_z=0`}</M> — in z-Richtung ändert sich die Phase nicht mehr, die Welle läuft
                parallel zur x-Achse.
              </>,
              <>
                <M>{String.raw`k_x>k`}</M>: <M>{String.raw`k_z`}</M> wird imaginär. Die Phase läuft nur noch in x, in z klingt das Feld
                exponentiell ab — ein evaneszentes Feld.
              </>,
            ]}
          >
            <SeparationMap />
          </VizCard>
        </Sub>

        <Sub id="2.5.3" title="Modale Lösungen">
          <Prose>
            <p>
              Schreibt man die beiden Rotorgleichungen (2.17c, d) komponentenweise an (2.39)–(2.44) und nimmt Ausbreitung in
              z-Richtung an (<M>{String.raw`\partial/\partial z=-\j k_z`}</M>), lassen sich alle Transversalkomponenten durch{" "}
              <M>{String.raw`E_z`}</M> und <M>{String.raw`H_z`}</M> ausdrücken, mit <M>{String.raw`\kappa^2=k^2-k_z^2`}</M>. Diese Gleichungen werden später für TM-, TE- und
              TEM-Wellen gebraucht.
            </p>
          </Prose>
          <Eq
            num="2.45–2.48"
            boxed
            label="Modale Lösungen in kartesischen Koordinaten"
            tex={String.raw`\begin{aligned}E_x&=\frac{-\j}{\kappa^2}\Big(k_z\frac{\partial}{\partial x}E_z+\omega\mu\frac{\partial}{\partial y}H_z\Big), & E_y&=\frac{-\j}{\kappa^2}\Big(k_z\frac{\partial}{\partial y}E_z-\omega\mu\frac{\partial}{\partial x}H_z\Big),\\ H_x&=\frac{-\j}{\kappa^2}\Big(k_z\frac{\partial}{\partial x}H_z-\omega\delta\frac{\partial}{\partial y}E_z\Big), & H_y&=\frac{-\j}{\kappa^2}\Big(k_z\frac{\partial}{\partial y}H_z+\omega\delta\frac{\partial}{\partial x}E_z\Big)\end{aligned}`}
          />
        </Sub>

        <Questions
          items={[
            {
              q: "Schreiben Sie die vier Maxwellgleichungen in differentieller Form an!",
              a: <M>{String.raw`\vec\nabla\cdot\vec D=\rho,\ \vec\nabla\cdot\vec B=0,\ \vec\nabla\times\vec E=-\tfrac{\partial}{\partial t}\vec B,\ \vec\nabla\times\vec H=\vec S+\tfrac{\partial}{\partial t}\vec D`}</M>,
            },
            {
              q: "Schreiben Sie die vier Maxwellgleichungen für harmonische Vorgänge in komplexer Schreibweise an (Ladungsfreiheit, nur E und H)!",
              a: <M>{String.raw`\vec\nabla\cdot\vec E=0,\ \vec\nabla\cdot\vec H=0,\ \vec\nabla\times\vec E=-\j\omega\mu\vec H,\ \vec\nabla\times\vec H=\j\omega\delta\vec E`}</M>,
            },
            {
              q: (
                <>
                  Was bedeutet <M>{String.raw`\tau_D`}</M> und was wird unter „effektiver Ladungsfreiheit“ verstanden?
                </>
              ),
              a: (
                <>
                  Zeitliches Abklingen freier Ladungen mit <M>{String.raw`\tau_D=\varepsilon/\sigma`}</M>; für Kupfer{" "}
                  <M>{String.raw`\tau_D\approx 10^{-19}`}</M> s. Für Zeiten groß gegen <M>{String.raw`\tau_D`}</M> gilt{" "}
                  <M>{String.raw`\vec\nabla\cdot\vec E=0`}</M>.
                </>
              ),
            },
            {
              q: "Was ist die Kontinuitätsgleichung?",
              a: (
                <>
                  <M>{String.raw`\vec\nabla\cdot\vec S+\frac{\partial}{\partial t}\rho=0`}</M> mit der Stromdichte{" "}
                  <M>{String.raw`\vec S`}</M> in A/m² und der Raumladungsdichte <M>{String.raw`\rho`}</M> in As/m³: Die Quellen der
                  Stromdichte entsprechen der Abnahmerate der Ladung.
                </>
              ),
            },
            {
              q: "Wie sind die Poyntingvektoren P und T definiert? Wie erhält man Wirk- und Blindleistungsflussdichte?",
              a: (
                <>
                  <M>{String.raw`\vec P(t)=\vec E(t)\times\vec H(t)`}</M>,{" "}
                  <M>{String.raw`\vec T=\frac12\vec E\times\vec H^*=\vec T_w+\j\vec T_b`}</M> mit{" "}
                  <M>{String.raw`\vec T_w=\Re\{\vec T\}`}</M>, <M>{String.raw`\vec T_b=\Im\{\vec T\}`}</M>.
                </>
              ),
            },
            {
              q: "Wie lautet der Satz von Poynting?",
              a: <>Gl. (2.27): Abnahme der elektromagnetischen Energie = Abstrahlung + Dissipation.</>,
            },
            {
              q: "Wie sieht der Separationsansatz aus, und wie lautet die Separationsbedingung?",
              a: (
                <>
                  <M>{String.raw`\Psi(x,y,z)=X(x)Y(y)Z(z)`}</M>, <M>{String.raw`k_x^2+k_y^2+k_z^2=k^2=\omega^2\mu\delta`}</M>.
                </>
              ),
            },
            {
              q: "Wie schreibt man die komplexe Dielektrizitätskonstante δ bei ohmschen Verlusten?",
              a: (
                <>
                  <M>{String.raw`\delta=\varepsilon-\j\frac{\sigma}{\omega}`}</M> mit dem Verlustwinkel{" "}
                  <M>{String.raw`\tan\theta=\frac{\sigma}{\omega\varepsilon}`}</M>.
                </>
              ),
            },
          ]}
        />
      </Section>
    </ChapterShell>
  );
}
