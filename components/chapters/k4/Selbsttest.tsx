import { Note, Questions } from "@/components/course/Course";
import { M } from "@/components/math/Tex";

/** Prüfungshinweis und Selbsttest (Fragenkatalog) für Kapitel 4 – server-safe, keine Hooks. */
export function Selbsttest() {
  return (
    <>
      <Note kind="pruefung">
        <p>
          Typische Aufgabe (Fragenkatalog): Welle unter dem Brewster-Winkel auf Glas mit <M>{String.raw`n_2 = 1{,}6`}</M>:{" "}
          <M>{String.raw`\Theta_\mathrm{e} = \Theta_\mathrm{r} = \arctan 1{,}6 \approx 58{,}0^\circ`}</M>, aus Snellius{" "}
          <M>{String.raw`\Theta_\mathrm{t} \approx 32{,}0^\circ`}</M>. Der reflektierte Strahl enthält dann nur den TE-Anteil, weil{" "}
          <M>{String.raw`\Gamma_\mathrm{TM} = 0`}</M>.
        </p>
      </Note>

      <Questions
        items={[
          {
            q: "Was ist der Brewsterwinkel und unter welchen Bedingungen tritt er auf?",
            a: (
              <p>
                Der Einfallswinkel, unter dem es keine Reflexion gibt; die gesamte Leistung wird transmittiert. Er tritt nur bei TM-Wellen auf:{" "}
                <M>{String.raw`\tan\Theta_B = \sqrt{\varepsilon_2/\varepsilon_1} = n_2/n_1 = n`}</M>.
              </p>
            ),
          },
          {
            q: "Eine TM-Welle möge auf eine Grenzschicht zwischen Vakuum (n₁ = 1) und Fensterglas (n₂ = 1,5) auftreffen. Geben Sie den Brewsterwinkel im Vakuum und im Glas an!",
            a: (
              <p>
                <M>{String.raw`\Theta_B = \arctan(n_2/n_1) = 56{,}3^\circ`}</M>; für den umgekehrten Fall werden <M>{String.raw`n_1`}</M> und{" "}
                <M>{String.raw`n_2`}</M> vertauscht: <M>{String.raw`\Theta_B = \arctan(1/1{,}5) = 33{,}7^\circ`}</M> (Folie 44).
              </p>
            ),
          },
          {
            q: "Was verstehen Sie allgemein unter dem Grundmodus eines beliebigen Wellenleiters?",
            a: (
              <p>
                Unter allen ausbreitungsfähigen Wellen gibt es stets einen Wellentyp mit der niedrigsten Grenzfrequenz (größten
                Grenzwellenlänge), die Grundwelle. Bei der Parallelplattenleitung ist das die TEM-Welle mit Grenzfrequenz 0 Hz.
              </p>
            ),
          },
          {
            q: "Wann sind zwei Wellentypen entartet? Was ist ein Modus?",
            a: (
              <p>
                Entartet: unterschiedliches Feldbild bei gleichen Ausbreitungseigenschaften (z. B. TE- und TM-Welle zum selben <M>m</M>).
                Modus: Wellentyp – bei der Parallelplattenleitung jede Welle, bei der eine natürliche Zahl von halben Wellenlängen zwischen
                die Platten passt; genau genommen gehören immer zwei Wellen dazu.
              </p>
            ),
          },
          {
            q: "Was ist der Unterschied zwischen einem gedämpften und einem evaneszenten Feld?",
            a: (
              <p>
                Ein evaneszentes Feld (z. B. in Medium 2 bei Totalreflexion) klingt in einer Richtung nur exponentiell ab, ohne dort eine
                Phasenänderung, und transportiert in diese Richtung keine Leistung. Ein gedämpftes Feld hat eine komplexe Wellenzahl:
                Abklingen und Phasendrehung zugleich.
              </p>
            ),
          },
        ]}
      />
    </>
  );
}
