/** Server-safe text blocks for Kapitel 9 (table S. 165, loss equations S. 176–180). */
import { Note, Prose } from "@/components/course/Course";
import { Eq, M } from "@/components/math/Tex";

const ROWS: [string, string, string, string][] = [
  ["Leitungsdämpfung", "hoch", "mittel", "niedrig"],
  ["Resonatorgüte", "niedrig", "mittel", "hoch"],
  ["Übertragbare Leistung", "niedrig", "mittel", "hoch"],
  ["Entkopplung benachbarter Schaltungsteile", "niedrig", "sehr groß", "sehr groß"],
  ["Bandbreite", "groß", "groß", "gering"],
  ["Miniaturisierbarkeit", "hervorragend", "mangelhaft", "mangelhaft"],
  ["Volumen, Gewicht", "gering", "groß", "groß"],
  ["Herstellbarkeit passiver Schaltungen", "sehr einfach", "einfach", "einfach"],
  ["Integrierbarkeit von Halbleitern", "einfach", "möglich", "möglich"],
  ["… von konzentrierten passiven Elementen", "sehr gut", "möglich", "möglich"],
  ["… von Ferritbauteilen", "sehr gut", "möglich", "gut"],
];

/** Tabelle S. 165 */
export function ComparisonTable() {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-surface">
      <table className="w-full min-w-[480px] text-sm">
        <thead className="bg-surface-2 text-left text-fg-2">
          <tr>
            <th className="px-3 py-2 font-medium">Eigenschaft (S. 165)</th>
            <th className="px-3 py-2 font-medium">Streifenleitung</th>
            <th className="px-3 py-2 font-medium">Koaxialleitung</th>
            <th className="px-3 py-2 font-medium">Hohlleiter</th>
          </tr>
        </thead>
        <tbody className="text-fg">
          {ROWS.map((r) => (
            <tr key={r[0]} className="border-t border-border">
              <td className="px-3 py-1.5 text-fg-2">{r[0]}</td>
              <td className="px-3 py-1.5 font-medium">{r[1]}</td>
              <td className="px-3 py-1.5">{r[2]}</td>
              <td className="px-3 py-1.5">{r[3]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Abschnitt 9.6: Power Loss Method, Leiterverluste (9.2), Rauhtiefe, dielektrische Verluste */
export function LossEquations() {
  return (
    <>
      <Prose>
        <p>
          Die Verluste werden wie beim Hohlleiter mit der <em>Power Loss Method</em> berechnet: die Leistung nimmt exponentiell
          ab, die Dämpfungskonstante setzt sich aus ohmschen Verlusten <M>{String.raw`\alpha_L`}</M> in den Leitern und
          dielektrischen Verlusten <M>{String.raw`\alpha_D`}</M> im Substrat zusammen.
        </p>
      </Prose>
      <Eq
        num="S. 176"
        label="Power Loss Method"
        tex={String.raw`\begin{gathered}P(z) = P_0\,\e^{-2\alpha z},\qquad \alpha = \alpha_L + \alpha_D\\[4pt] \alpha_L = -\frac{\partial}{\partial z}P(z)\,\frac{1}{2P(z)}\end{gathered}`}
      />
      <Prose>
        <p>
          Modellannahme für die Leiterverluste: <M>{String.raw`w \gg h`}</M>, die Leitung verhält sich wie eine
          Parallelplattenleitung (S. 177). Der Verlust pro Längeneinheit wächst mit dem Oberflächenwiderstand{" "}
          <M>{String.raw`\mathbb{R}`}</M>, mit <M>{String.raw`|H_{x0}|^2`}</M> und mit der Breite <M>w</M>; die transportierte
          Leistung ist das Integral des Poyntingvektors über den Querschnitt <M>{String.raw`h\times w`}</M>.
        </p>
      </Prose>
      <Eq
        num="S. 177"
        tex={String.raw`\begin{gathered}-\frac{\partial}{\partial z}P(z) = |H_{x0}|^2\,\mathbb{R}\,w,\qquad \mathbb{R} = \sqrt{\frac{\omega\mu}{2\sigma}}\\[4pt] P = \int \vec P\cdot\dd\vec F = \frac{1}{2}\int E_y H_x^*\,\dd x\,\dd y = \frac{1}{2\eta}|E_{y0}|^2\,h\,w\end{gathered}`}
      />
      <Eq
        num="S. 177"
        tex={String.raw`\begin{gathered}\alpha_L = \frac{1}{2P(z)}\sqrt{\frac{\omega\mu}{2\sigma}}\,w\,|H_{x0}|^2 = \sqrt{\frac{\omega\mu}{2\sigma}}\,\frac{1}{\eta h}\\[4pt] Z_W = \eta\,\frac{h}{w}\end{gathered}`}
      />
      <Eq num="9.2" boxed label="Leiterdämpfung" tex={String.raw`\alpha_L = \sqrt{\frac{\omega\mu}{2\sigma}}\;\frac{1}{Z_W\,w}`} />
      <Note kind="merke">
        <p>
          „Für konstanten Wellenwiderstand einer Mikrostrip-Leitung (also <M>w/h</M> = const.) ist die Leiterdämpfung invers
          proportional zum Leiterabstand <M>h</M> (und Streifenbreite <M>w</M>) und direkt proportional zur Wurzel aus der
          Frequenz.“ (S. 177) Achtung: <M>\eta</M> ist der Feldwellenwiderstand, <M>{String.raw`Z_W`}</M> der Wellenwiderstand
          der Leitung.
        </p>
      </Note>
      <Prose>
        <p>
          Der Strom ist dabei nicht gleichmäßig verteilt (S. 178): auf der Unterseite des Streifens fließt mehr als auf der
          Oberseite, zu den Kanten hin steigt er an, und in der Grundplatte konzentriert er sich unter dem Streifen. Abb. 10
          (S. 180) zeigt die so genauer bestimmte Leiterdämpfung als Funktion von <M>w/h</M>. Für eine raue Leiteroberfläche
          (Rauhtiefe <M>\Delta</M>, RMS) gibt das Skriptum ohne Beweis an, mit der Eindringtiefe{" "}
          <M>{String.raw`d_1 = \sqrt{2/(\omega\mu_0\sigma_1)}`}</M> (Kap. 5):
        </p>
      </Prose>
      <Eq num="S. 179" label="Rauhtiefe" tex={String.raw`\alpha_L' = \alpha_L\left(1 + \frac{2}{\pi}\arctan\!\left(1{,}4\,\frac{\Delta}{d_1}\right)\right)`} />
      <Prose>
        <p>
          Die dielektrischen Verluste folgen aus dem Verlustfaktor <M>{String.raw`\tan\delta = s`}</M>. Für die
          Parallelplattenleitung (<M>{String.raw`w \gg h`}</M>) ist <M>{String.raw`\alpha_D = k_E\,s/2 = \frac{\pi}{\lambda}\tan\delta`}</M>;
          ist <M>w</M> nicht <M>{String.raw`\gg h`}</M>, liegt nur ein Teil des Feldes im verlustbehafteten Substrat und es kommt
          ein Korrekturfaktor hinzu. <M>\lambda</M> ist die Wellenlänge auf der Leitung, <M>{String.raw`\lambda = \lambda_0/\sqrt{\varepsilon_\mathrm{eff}}`}</M>{" "}
          (so in Übung 14).
        </p>
      </Prose>
      <Eq
        num="S. 179"
        boxed
        label="Dielektrische Dämpfung"
        tex={String.raw`\alpha_D = \frac{\pi}{\lambda}\tan\delta\left(\frac{\varepsilon_r}{\varepsilon_\mathrm{eff}}\,\frac{\varepsilon_\mathrm{eff}-1}{\varepsilon_r - 1}\right)`}
      />
      <Note kind="merke">
        <p>
          „Die dielektrischen Verluste sind somit proportional zur Frequenz“ – handschriftlich: <M>{String.raw`1/\lambda \sim \omega`}</M>!
          Die Leiterverluste wachsen dagegen nur mit <M>{String.raw`\sqrt{\omega}`}</M>. Bei hohen Frequenzen gewinnt deshalb
          irgendwann immer das Dielektrikum.
        </p>
      </Note>
    </>
  );
}
