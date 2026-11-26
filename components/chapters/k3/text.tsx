import { Note, Prose } from "@/components/course/Course";
import { Eq, M } from "@/components/math/Tex";

/* Server-safe text blocks of the Kapitel-3 page (keeps page.tsx short). */

export function Sec31Text() {
  return (
    <>
      <Prose>
        <p>
          Ausgangspunkt sind die Maxwellschen Gleichungen im idealen Dielektrikum (homogen, isotrop,{" "}
          <M>{String.raw`\sigma = 0`}</M> – Isolator). Der einfachste Ansatz verlangt, dass sich die Felder nur in
          z-Richtung ändern: <M>{String.raw`\partial/\partial x \equiv 0,\ \partial/\partial y \equiv 0,\ \partial/\partial z \neq 0`}</M>.
        </p>
      </Prose>
      <Eq num="3.1" tex={String.raw`\vec\nabla\times\vec E = -\mu\frac{\partial}{\partial t}\vec H`} />
      <Eq num="3.2" tex={String.raw`\vec\nabla\times\vec H = \varepsilon\frac{\partial}{\partial t}\vec E`} />
      <Prose>
        <p>
          Damit zerfallen die Rotationsgleichungen in sechs Komponentengleichungen. Je zwei koppeln ein Paar aus E- und
          H-Komponente – hier <M>{String.raw`e_x`}</M> und <M>{String.raw`h_y`}</M>; (3.4) und (3.6) koppeln analog{" "}
          <M>{String.raw`e_y`}</M> und <M>{String.raw`h_x`}</M>:
        </p>
      </Prose>
      <Eq num="3.3" tex={String.raw`-\frac{\partial}{\partial z}h_y = \varepsilon\frac{\partial}{\partial t}e_x`} />
      <Eq num="3.7" tex={String.raw`-\frac{\partial}{\partial z}e_x = \mu\frac{\partial}{\partial t}h_y`} />
      <Eq num="3.5, 3.8" tex={String.raw`0 = \varepsilon\frac{\partial}{\partial t}e_z, \qquad 0 = \mu\frac{\partial}{\partial t}h_z`} />
      <Note kind="merke">
        (3.5) und (3.8): Zeitlich konstante Feldbeiträge in z-Richtung sind „uns egal, wir suchen Wellen“. Es bleibt
        die <strong>transversal elektromagnetische (TEM) Welle</strong> – keine Feldkomponenten in z-Richtung (S. 21).
      </Note>
      <Prose>
        <p>
          Eliminiert man <M>{String.raw`h_y`}</M> aus (3.3) und (3.7), entsteht die eindimensionale homogene
          Wellengleichung. Ihre allgemeine Lösung (d’Alembert) sind zwei beliebige Funktionen, die mit der Geschwindigkeit{" "}
          <M>{String.raw`v`}</M> in entgegengesetzte Richtungen laufen. Dass das stimmt, sieht man mit der Kettenregel
          (S. 22): <M>{String.raw`\frac{\partial}{\partial z}f(z-vt) = f'(z-vt)`}</M>,{" "}
          <M>{String.raw`\frac{\partial}{\partial t}f(z-vt) = -v\,f'(z-vt)`}</M> – eingesetzt in (3.9) bleibt nur{" "}
          <M>{String.raw`1 - \mu\varepsilon v^2 = 0`}</M>.
        </p>
      </Prose>
      <Eq num="3.9" boxed label="Wellengleichung" tex={String.raw`\frac{\partial^2}{\partial z^2}e_x - \mu\varepsilon\frac{\partial^2}{\partial t^2}e_x = 0`} />
      <Eq
        num="3.10"
        boxed
        label="Eindimensionale homogene Wellengleichung, Lösungsansatz"
        tex={String.raw`e_x(z,t) = \underbrace{c_1 f_1(z-vt)}_{=\,e_x^+(z,t)\ \text{vorlaufend}} + \underbrace{c_2 f_2(z+vt)}_{=\,e_x^-(z,t)\ \text{rücklaufend}}`}
      />
      <Eq
        num="3.11"
        boxed
        label="Phasengeschwindigkeit"
        tex={String.raw`\begin{gathered} v = \frac{1}{\sqrt{\varepsilon\mu}} = \frac{\omega}{k} = \frac{1}{\sqrt{\varepsilon_0\mu_0}}\,\frac{1}{\sqrt{\varepsilon_r\mu_r}} = \frac{c_0}{\sqrt{\varepsilon_r\mu_r}} \\ c_0 = 2{,}997\,924\,580\cdot 10^8\ \mathrm{m/s} \end{gathered}`}
      />
      <Note kind="hinweis">
        <M>{String.raw`c_1, c_2`}</M> sind im Allgemeinen komplexwertig, <M>{String.raw`f_1, f_2`}</M> zweimal stetig
        differenzierbar. <M>{String.raw`v = \omega/k`}</M> gilt „natürlich nur bei Sinuswelle“; vorausgesetzt ist, dass{" "}
        <M>{String.raw`\varepsilon_r, \mu_r`}</M> frequenzunabhängig sind (S. 22).
      </Note>
    </>
  );
}

export function Sec32Text() {
  return (
    <>
      <Prose>
        <p>
          Polarisation beschreibt die Orientierung der <em>elektrischen</em> Feldvektoren. Die allgemeine (elliptische)
          Form ist eine Linearkombination zweier HEW gleicher Frequenz (in der Praxis aus derselben Quelle), die eine mit{" "}
          <M>{String.raw`e_x`}</M>, die andere mit <M>{String.raw`e_y`}</M> und einer Phasendifferenz{" "}
          <M>{String.raw`\psi`}</M>. An einem festen Ort ist das eine Parameterdarstellung einer Ellipse (S. 28).
        </p>
      </Prose>
      <Eq
        label="Elliptische Polarisation, allgemeine Form (S. 28)"
        tex={String.raw`\begin{aligned} \vec E_1 &= \vec E_x = (E_1\vec i_x + 0\,\vec i_y)\,\e^{-\j kz} \\ \vec E_2 &= \vec E_y = (0\,\vec i_x + E_2\vec i_y)\,\e^{-\j kz} \\ e_x(z,t) &= E_1\cos(\omega t - kz) \\ e_y(z,t) &= E_2\cos(\omega t - kz + \psi) \end{aligned}`}
      />
      <Eq label="Konstanter Ort: Parameterdarstellung einer Ellipse (S. 28)" tex={String.raw`\begin{gathered} e_x(0,t) = E_1\cos(\omega t) \\ e_y(0,t) = E_2\cos(\omega t + \psi) \end{gathered}`} />
      <Prose>
        <p>
          Kenngrößen: die <strong>Elliptizität</strong> <M>{String.raw`a/b`}</M> oder <M>{String.raw`20\log(a/b)`}</M>{" "}
          (große zu kleiner Halbachse, Abb. 3.4), der <strong>Neigungswinkel</strong> <M>{String.raw`\theta`}</M> der
          Ellipse gegen eine feste Bezugsfläche und die <strong>Händigkeit</strong> (links/rechts). Grenzfälle sind die
          lineare Polarisation (Abb. 3.2, z. B. nur <M>{String.raw`E_x`}</M>) und die zirkulare Polarisation:
        </p>
      </Prose>
      <Eq
        label="Zirkulare Polarisation, Elliptizität = 0 dB (S. 30)"
        tex={String.raw`\begin{gathered} \psi = \mp\frac{\pi}{2},\ E_1 = E_2 = E: \qquad e_x(0,t) = E\cos(\omega t) \\ e_y(0,t) = E\cos\!\left(\omega t \mp \frac{\pi}{2}\right) = \pm E\sin(\omega t) \end{gathered}`}
      />
      <Note kind="merke" title="Definition (S. 30)">
        Bei konstantem Ort, in Ausbreitungsrichtung gesehen, dreht sich das Feld einer rechtszirkular polarisierten
        Welle im Uhrzeigersinn (<M>{String.raw`\psi = -\pi/2`}</M>). Ergo bildet sie eine{" "}
        <strong>Linksschraube im Raum</strong> – „wir frieren die Zeit ein, um die Linksschraube zu sehen“ (S. 31,
        Abb. 3.6). In der Sprache der Helizität (Prechtl, S. 31a): Rechtsschraube = positive Helizität = linkszirkular.
      </Note>
      <Eq label="Zeit eingefroren, t = 0 (S. 31 mit S. 28)" tex={String.raw`e_x(z,0) = E\cos(-kz) = E\cos(kz), \qquad e_y(z,0) = E\cos(-kz + \psi)`} />
      <Note kind="hinweis">
        Die Nullphase ist willkürlich. Vorsicht Notation: derselbe Buchstabe steht für Zeiger und Amplitude (S. 28).
        Die Bilder verwenden die Lage der Achsen aus Abb. 3.4: x nach rechts, y nach unten, z in die Zeichenebene hinein.
      </Note>
    </>
  );
}

export function Sec33Text() {
  return (
    <>
      <Prose>
        <p>
          Zwischen zwei unendlich ausgedehnten, ideal leitenden Platten im Abstand <M>{String.raw`d`}</M> ist die HEW
          eine exakte Lösung (Leitungswelle, Lecherwelle); für Streifen der Breite <M>{String.raw`w`}</M> ist sie eine
          gute Näherung (S. 33). Verwendet wird die „zweite Lösung“ mit <M>{String.raw`E_y`}</M>,{" "}
          <M>{String.raw`H_x`}</M>. Den <strong>Leitungswellenwiderstand</strong> erhält man, indem man die
          transportierte Leistung einmal mit der Feldtheorie und einmal mit der Leitungstheorie ausrechnet.
        </p>
      </Prose>
      <Eq label="Rechnung laut Feldtheorie (S. 34)" tex={String.raw`\vec E = E_{y0}\,\e^{-\j kz}\,\vec i_y, \qquad \eta\vec H = -E_{y0}\,\e^{-\j kz}\,\vec i_x`} />
      <Eq
        num="3.15"
        tex={String.raw`\begin{aligned} P &= \int\vec P\cdot\dd\vec F = \frac12\Re\Big\{\int(\vec E\times\vec H^*)\cdot\dd\vec F\Big\} \\ &= \frac{wd}{2}\Re\Big\{-E_{y0}\,\e^{-\j kz}\Big(-\frac{E_{y0}^*}{\eta}\,\e^{+\j kz}\Big)\Big\} = \frac{|E_{y0}|^2}{2\eta}\,wd \end{aligned}`}
      />
      <Eq
        num="3.16"
        label="Rechnung laut Leitungstheorie (S. 35)"
        tex={String.raw`P = \frac{|U|^2}{2Z_{PV}}, \qquad U = \int_{-d}^{0}E_y\,\dd y = E_{y0}\,d, \qquad P = \frac{|E_{y0}|^2 d^2}{2Z_{PV}}`}
      />
      <Eq boxed label="Leitungswellenwiderstand der Parallelplattenleitung (S. 35)" tex={String.raw`Z_L = Z_{PV} = \eta\,\frac{d}{w} \qquad \text{Medium: } \eta = \sqrt{\mu/\varepsilon}, \quad \text{Geometrie: } d/w`} />
      <Note kind="hinweis">
        <M>{String.raw`|U|`}</M> ist der Spitzenwert („Sinusspannung“). Bei unendlicher Leitfähigkeit der Platten gibt
        es im Leiter kein <M>{String.raw`\vec E`}</M> und kein <M>{String.raw`\vec H`}</M>; bei endlicher dringt das Feld
        ein – die Eindringtiefe folgt in 3.4.
      </Note>
    </>
  );
}

export function Sec34Text() {
  return (
    <>
      <Prose>
        <p>
          Mit Leitfähigkeit <M>{String.raw`\sigma`}</M> kommt im Durchflutungsgesetz der Leitungsstrom hinzu. Die Lösung:
          man fasst ihn in einer komplexen Dielektrizitätskonstante <M>{String.raw`\delta`}</M> zusammen und setzt sie
          „rein formal in die verlustlose Lösung ein“ (S. 36). Primäre Konstanten sind{" "}
          <M>{String.raw`\varepsilon, \mu, \sigma, \omega`}</M>.
        </p>
      </Prose>
      <Eq num="3.17" tex={String.raw`\vec\nabla\times\vec E = -\j\omega\mu\vec H`} />
      <Eq num="3.18" tex={String.raw`\vec\nabla\times\vec H = \sigma\vec E + \j\omega\varepsilon\vec E`} />
      <Eq
        boxed
        label="Komplexe Dielektrizitätskonstante (S. 36)"
        tex={String.raw`\delta = \varepsilon - \j\frac{\sigma}{\omega} = \varepsilon(1-\j s), \qquad s = \frac{1}{Q} = \tan\theta = \frac{\sigma}{\varepsilon\omega}`}
      />
      <Prose>
        <p>
          <M>{String.raw`Q`}</M> ist die „Güte“ des Mediums, <M>{String.raw`\theta`}</M> der Verlustwinkel. Mit dem i. A.
          komplexen Ausbreitungsvektor <M>{String.raw`\vec\gamma = \vec\alpha + \j\vec\beta`}</M> trennen sich Betrag und
          Phase der Welle: Flächen <M>{String.raw`\vec\alpha\cdot\vec r = \text{const.}`}</M> haben konstante Amplitude,
          Flächen <M>{String.raw`\vec\beta\cdot\vec r = \text{const.}`}</M> konstante Phase.
        </p>
      </Prose>
      <Eq num="3.33" tex={String.raw`\left|\e^{-\vec\gamma\cdot\vec r}\right| = \e^{-\vec\alpha\cdot\vec r}`} />
      <Eq num="3.34" tex={String.raw`\arg\!\left(\e^{-\vec\gamma\cdot\vec r}\right) = -\vec\beta\cdot\vec r`} />
    </>
  );
}

export function Sec341Text() {
  return (
    <>
      <Prose>
        <p>
          Abgeleitete elektromagnetische Größen sind frequenzabhängig – schon weil <M>{String.raw`s`}</M> den Faktor{" "}
          <M>{String.raw`1/\omega`}</M> enthält (S. 37). Bezugsgrößen sind die Werte für{" "}
          <M>{String.raw`\sigma = 0`}</M>: <M>{String.raw`k_E = \omega\sqrt{\mu\varepsilon}`}</M>,{" "}
          <M>{String.raw`\eta_E = \sqrt{\mu/\varepsilon}`}</M>.
        </p>
      </Prose>
      <Eq num="3.19" label="Feldwellenwiderstand" tex={String.raw`\eta^2 = \frac{\mu}{\delta} = \frac{\mu}{\varepsilon}\frac{1}{1-\j s}, \qquad \eta = \mathbb R + \j\mathbb X = \eta_E\frac{1}{\sqrt{1-\j s}}`} />
      <Eq num="3.20" label="Wellenzahl" tex={String.raw`\j k_z = \j\omega\sqrt{\mu\delta} = \j\omega\sqrt{\mu\varepsilon}\sqrt{1-\j s} = \gamma = \alpha + \j\beta, \qquad \j k_z = \j k_E\sqrt{1-\j s}`} />
      <Eq num="3.21" boxed tex={String.raw`\mathbb R = \eta_E\sqrt{\frac{\sqrt{1+s^2}+1}{2(1+s^2)}}, \qquad \mathbb X = \eta_E\sqrt{\frac{\sqrt{1+s^2}-1}{2(1+s^2)}}`} />
      <Eq num="3.22" boxed tex={String.raw`\alpha = k_E\sqrt{\frac{\sqrt{1+s^2}-1}{2}}, \qquad \beta = k_E\sqrt{\frac{\sqrt{1+s^2}+1}{2}}`} />
      <Note kind="hinweis" title="Zur Nummerierung">
        Auf S. 37 sind die Nummern von <M>{String.raw`\mathbb R, \mathbb X`}</M> und <M>{String.raw`\alpha, \beta`}</M>{" "}
        handschriftlich von (3.19)/(3.20) auf (3.21)/(3.22) korrigiert; (3.19) und (3.20) bezeichnen dann die
        Definitionen von <M>{String.raw`\eta`}</M> und <M>{String.raw`\j k_z`}</M> (so auch das Beiblatt nach S. 37 und Übung 4). Um zu
        (3.21) und (3.22) zu kommen, sind vernünftige Annahmen über die Vorzeichen nötig: der Trick{" "}
        <M>{String.raw`\sqrt{(a+b)^2} = (a+b)`}</M> unter Berücksichtigung der Vorzeichenkonvention (Beiblatt nach S. 37, Übung 4).
      </Note>
    </>
  );
}

export function SpecialCases() {
  return (
    <>
      <Eq
        label="Spezialfälle (S. 38)"
        tex={String.raw`\begin{aligned} &\text{Quasidielektrikum } (Q \gg 1,\ s \ll 1){:} \\ &\qquad \eta \approx \eta_E\Big(1+\j\frac{s}{2}\Big), \qquad \gamma = \j k_z \approx k_E\Big(\frac{s}{2}+\j\Big) \\[4pt] &\text{Quasileiter } (Q \ll 1,\ s \gg 1){:} \\ &\qquad \eta \approx \eta_E\frac{1+\j}{\sqrt{2s}}, \qquad \gamma = \j k_z \approx k_E\sqrt{\frac{s}{2}}\,(1+\j) \end{aligned}`}
      />
      <Eq boxed label="Eindringtiefe in den Quasileiter (S. 38)" tex={String.raw`d = \frac{1}{\alpha} \approx \frac{1}{k_E}\sqrt{\frac{2}{s}} = \sqrt{\frac{2}{\omega\mu\sigma}}`} />
      <Note kind="pruefung">
        Eindringtiefe: „wichtig, merken!“ (S. 38). Sie ist jene Tiefe, bei der die Feldstärke auf den{" "}
        <M>{String.raw`\e^{-1}`}</M>-fachen Wert abgesunken ist (Fragenkatalog, Frage 22). Quasidielektrika: Kunststoff,
        Papier, Öl; Quasileiter: Erdboden, Metalle. Weitere Verfolgung: Kapitel 5 „Oberflächenwelle“.
      </Note>
    </>
  );
}
