/* Static text blocks for Kapitel 6 (server-compatible, no hooks). */

import { Note, Questions } from "@/components/course/Course";
import { Eq, M } from "@/components/math/Tex";

/** Field components of TE and TM waves, S. 118 (H_y of TE as corrected by hand: cos·sin). */
export function FieldEquations() {
  return (
    <>
      <Eq
        label="TE- (H-) Wellen (S. 118)"
        tex={String.raw`\begin{aligned}
E_x &= \frac{\j\omega\mu}{\kappa^2}\frac{n\pi}{b}A\cos\left(\frac{m\pi}{a}x\right)\sin\left(\frac{n\pi}{b}y\right)\e^{-\j k_z z}\\
E_y &= -\frac{\j\omega\mu}{\kappa^2}\frac{m\pi}{a}A\sin\left(\frac{m\pi}{a}x\right)\cos\left(\frac{n\pi}{b}y\right)\e^{-\j k_z z}\\
E_z &= 0\\
H_x &= \frac{\j k_z}{\kappa^2}\frac{m\pi}{a}A\sin\left(\frac{m\pi}{a}x\right)\cos\left(\frac{n\pi}{b}y\right)\e^{-\j k_z z}\\
H_y &= \frac{\j k_z}{\kappa^2}\frac{n\pi}{b}A\cos\left(\frac{m\pi}{a}x\right)\sin\left(\frac{n\pi}{b}y\right)\e^{-\j k_z z}\\
H_z &= A\cos\left(\frac{m\pi}{a}x\right)\cos\left(\frac{n\pi}{b}y\right)\e^{-\j k_z z}
\end{aligned}`}
      />
      <Eq
        label="TM- (E-) Wellen (S. 118)"
        tex={String.raw`\begin{aligned}
E_x &= -\frac{\j k_z}{\kappa^2}\frac{m\pi}{a}B\cos\left(\frac{m\pi}{a}x\right)\sin\left(\frac{n\pi}{b}y\right)\e^{-\j k_z z}\\
E_y &= -\frac{\j k_z}{\kappa^2}\frac{n\pi}{b}B\sin\left(\frac{m\pi}{a}x\right)\cos\left(\frac{n\pi}{b}y\right)\e^{-\j k_z z}\\
E_z &= B\sin\left(\frac{m\pi}{a}x\right)\sin\left(\frac{n\pi}{b}y\right)\e^{-\j k_z z}\\
H_x &= \frac{\j\omega\varepsilon}{\kappa^2}\frac{n\pi}{b}B\sin\left(\frac{m\pi}{a}x\right)\cos\left(\frac{n\pi}{b}y\right)\e^{-\j k_z z}\\
H_y &= -\frac{\j\omega\varepsilon}{\kappa^2}\frac{m\pi}{a}B\cos\left(\frac{m\pi}{a}x\right)\sin\left(\frac{n\pi}{b}y\right)\e^{-\j k_z z}\\
H_z &= 0
\end{aligned}`}
      />
      <Eq label="S. 119" tex={String.raw`\begin{aligned}k^2 - k_z^2 = \kappa^2 &= \left(\frac{m\pi}{a}\right)^2 + \left(\frac{n\pi}{b}\right)^2\\ &\equiv \omega^2\varepsilon\mu - k_z^2\end{aligned}`} />
      <Note kind="hinweis">
        In <M>{String.raw`H_y`}</M> der TE-Welle ist auf S. 118 handschriftlich <M>{String.raw`\sin\to\cos`}</M> und{" "}
        <M>{String.raw`\cos\to\sin`}</M> korrigiert; hier steht die korrigierte Form <M>{String.raw`\cos(m\pi x/a)\sin(n\pi y/b)`}</M>.
      </Note>
    </>
  );
}

/** Self-test questions from the Fragenkatalog (Nr. 28–33, 66). */
export function Selbsttest() {
  return (
    <Questions
      items={[
        {
          q: "Was ist der Grundmodus des Rechteckhohlleiters? (Fr. 28)",
          a: (
            <p>
              Der TE<sub>10</sub>-Modus (H<sub>10</sub>), mit <M>{String.raw`\lambda_\mathrm{G} = 2a`}</M> und{" "}
              <M>{String.raw`\lambda_\mathrm{H} = \lambda/\sqrt{1-(\lambda/\lambda_\mathrm{G})^2}`}</M>.
            </p>
          ),
        },
        {
          q: "Wie hängen Phasen- und Gruppengeschwindigkeit im Rechteckhohlleiter von der Grenzwellenlänge ab? Skizzieren Sie den Zusammenhang. (Fr. 29, 32)",
          a: (
            <p>
              <M>{String.raw`v_\mathrm{P} = c/\sqrt{1-(\lambda/\lambda_\mathrm{G})^2}`}</M>, <M>{String.raw`v_\mathrm{G} = c\sqrt{1-(\lambda/\lambda_\mathrm{G})^2}`}</M>; Skizze: Ansicht „v/c über λ/λ_G“ im
              Dispersionsdiagramm.
            </p>
          ),
        },
        {
          q: "Ist in einem Rechteckhohlleiter (a = 3 cm, b = 1,8 cm) bei 1 GHz und 10 GHz Wellenausbreitung möglich? (Fr. 31)",
          a: (
            <p>
              1 GHz: <M>{String.raw`\lambda = 299{,}8\ \mathrm{mm} > \lambda_{\mathrm G,10} = 2a = 60\ \mathrm{mm}`}</M> – keine Ausbreitung. 10 GHz:{" "}
              <M>{String.raw`\lambda = 29{,}98\ \mathrm{mm} < 60\ \mathrm{mm}`}</M> – TE<sub>10</sub> breitet sich aus. Die Modenkarte (Preset
              „Fragenkatalog 31“) zeigt: bei 10 GHz liegen auch TE<sub>01</sub> (8,33 GHz), TE<sub>11</sub>/TM<sub>11</sub> (9,71 GHz) und knapp TE
              <sub>20</sub> (9,99 GHz) über ihrer Grenzfrequenz.
            </p>
          ),
        },
        {
          q: "Zeichnen Sie das Dispersionsdiagramm einer TEM-Welle und einer TE₁₀-Welle. (Fr. 33)",
          a: <p>TEM: Gerade durch den Ursprung (HEW). TE₁₀: beginnt bei f_G,10 mit k_z = 0 und nähert sich für hohe f der Geraden (Dispersionsdiagramm oben).</p>,
        },
        {
          q: "Unterschied zwischen gedämpftem und evaneszentem Feld? (Fr. 66)",
          a: (
            <p>
              Das evaneszente Feld klingt mit reellem Exponenten exponentiell ab und transportiert keine Leistung (TE<sub>10</sub> unterhalb von{" "}
              <M>{String.raw`f_\mathrm{G}`}</M>); das gedämpfte Feld enthält die komplette komplexe Wellenzahl, läuft also und wird dabei schwächer
              (Power Loss Method, <M>{String.raw`P_0\e^{-2\alpha z}`}</M>).
            </p>
          ),
        },
      ]}
    />
  );
}
