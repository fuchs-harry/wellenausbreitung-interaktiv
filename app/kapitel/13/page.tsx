import type { Metadata } from "next";
import { ChapterShell, Note, Prose, Questions, Section, Sub, VizCard } from "@/components/course/Course";
import { Eq, M } from "@/components/math/Tex";
import { chapter } from "@/lib/chapters";
import { TwoPathChannel } from "@/components/chapters/k13/TwoPathChannel";
import { TwoWaveInterference } from "@/components/chapters/k13/TwoWaveInterference";
import { DopplerBeat } from "@/components/chapters/k13/DopplerBeat";
import { PlaneWaveStatistics } from "@/components/chapters/k13/PlaneWaveStatistics";
import { FadingMechanisms } from "@/components/chapters/k13/FadingMechanisms";
import { BandwidthClass } from "@/components/chapters/k13/BandwidthClass";
import { DelayProfileISI } from "@/components/chapters/k13/DelayProfileISI";

export const metadata: Metadata = { title: `Kapitel 13 · ${chapter(13).title}` };

const toc = [
  { id: "13.1", title: "Zeitinvariante Zweiwegeausbreitung" },
  { id: "13.2", title: "Zeitvariante Zweiwegeausbreitung" },
  { id: "13.3", title: "Statistische Beschreibung" },
  { id: "13.4", title: "Klein- und großräumiger Schwund" },
  { id: "13.5", title: "Bandbreitedefinition" },
  { id: "13.6", title: "Zeitdispersion" },
  { id: "13.7", title: "Statistische Kanalparameter" },
];

export default function Page() {
  return (
    <ChapterShell
      n={13}
      toc={toc}
      intro={
        <p>
          Im Mobilfunk erreicht das Signal den Empfänger fast nie auf nur einem Weg: Gebäude, Fahrzeuge und Bäume streuen
          die Welle, und am Empfänger überlagern sich viele Teilwellen mit verschiedenen Amplituden, Phasen und Laufzeiten.
          Laut S. 274 hat das zwei wichtige Folgen: <strong>Schwund</strong> (fading), also Einbrüche des Empfangspegels
          abhängig von Ort, Zeit und Frequenz, und <strong>Intersymbol-Interferenz</strong> (ISI) durch die
          Verzögerungsverbreiterung. Das Kapitel beginnt mit dem einfachsten Fall, zwei Wegen, und geht dann zur
          statistischen Beschreibung vieler Wege über.
        </p>
      }
    >
      {/* ------------------------------------------------------------ 13.1 */}
      <Section id="13.1" title="Zeitinvariante Zweiwegeausbreitung">
        <Prose>
          <p>
            Im <em>Zweiwegemodell</em> (S. 275) gelangt das Signal über zwei Streuer zum Empfänger. Die Wege der Länge{" "}
            <M>{String.raw`d_1`}</M> und <M>{String.raw`d_2`}</M> haben die Laufzeiten (13.1). Ein kurzer Impuls des
            Senders kommt deshalb als zwei gewichtete Impulse an: Das ist die <strong>Stoßantwort</strong> (13.2) des
            Kanals. Ihre Fouriertransformierte ist die Übertragungsfunktion (13.3).
          </p>
        </Prose>
        <Eq num="13.1" tex={String.raw`\tau_1 = d_1/c, \qquad \tau_2 = d_2/c`} />
        <Eq num="13.2" label="Stoßantwort" tex={String.raw`\mathbf{h}(\tau) = \mathbf{A}_1\,\delta(\tau-\tau_1) + \mathbf{A}_2\,\delta(\tau-\tau_2)`} />
        <Eq
          num="13.3"
          boxed
          label="Übertragungsfunktion"
          tex={String.raw`\mathbf{H}(j\omega) = \int_0^\infty \mathbf{h}(\tau)\,e^{-j\omega\tau}\,d\tau = \mathbf{A}_1\,e^{-j\omega\tau_1} + \mathbf{A}_2\,e^{-j\omega\tau_2}`}
        />
        <Prose>
          <p>
            Der Betrag (13.4) hängt nur vom Laufzeitunterschied <M>{String.raw`\Delta\tau`}</M> ab: Der Kosinus läuft
            mit wachsender Frequenz periodisch durch. Wo <M>{String.raw`\cos(\omega\Delta\tau) = -1`}</M> ist, löschen
            sich die beiden Wellen teilweise aus – es entstehen <strong>Schwundlöcher</strong> im Abstand (13.5). Die
            Phase (13.6) bestimmt die Gruppenlaufzeit (13.7).
          </p>
        </Prose>
        <Eq num="13.4" tex={String.raw`|\mathbf{H}(j\omega)| = \sqrt{A_1^2 + A_2^2 + 2A_1A_2\cos(\omega\cdot\Delta\tau)} \qquad\text{mit}\quad \Delta\tau = \tau_2-\tau_1`} />
        <Eq num="13.5" boxed tex={String.raw`\Delta f_\mathrm{Notch} = \frac{1}{\Delta\tau}`} />
        <Eq num="13.6" tex={String.raw`\mathbf{H}(j\omega) = |\mathbf{H}(j\omega)|\,e^{j\phi_H(j\omega)}`} />
        <Eq num="13.7" boxed tex={String.raw`\tau_{Gr} = -\frac{d\phi_H}{d\omega}`} />
        <VizCard
          title="Zweiwegekanal: Stoßantwort, Schwundlöcher und Gruppenlaufzeit"
          eqs={["13.1", "13.2", "13.3", "13.4", "13.5", "13.6", "13.7"]}
          observe={[
            "Preset „Autoradio“ reproduziert S. 276/277: Schwundlöcher bei 90,25 und 90,75 MHz (Abstand 1/Δτ = 500 kHz), etwa −32 dB tief, und Gruppenlaufzeit-Spitzen von etwa −34 µs.",
            "Schiebe A₂ gegen A₁ = 1: Je ähnlicher die Amplituden, desto tiefer die Löcher und desto höher die Spitzen der Gruppenlaufzeit.",
            "Für A₂ > A₁ klappen die Spitzen von τ_Gr nach oben, während |H| gleich bleibt, denn (13.4) ist in A₁ und A₂ symmetrisch.",
            "τ₁ verschiebt nur die Gruppenlaufzeit; |H| hängt allein von Δτ ab. Größeres Δτ ergibt dichter liegende Löcher.",
          ]}
          caption="Frequenzbereich 90–91 MHz wie auf S. 276. τ_Gr wird nach (13.7) numerisch aus der Phase von (13.3) berechnet. Gestrichelt: Lage der Schwundlöcher (cos(ωΔτ) = −1)."
        >
          <TwoPathChannel />
        </VizCard>
        <Note kind="merke" title="„Wann sind die Schwundlöcher besonders tief?“">
          <p>
            Diese Frage hat der Vortragende auf S. 276 notiert. Im Loch ist <M>{String.raw`\cos(\omega\Delta\tau) = -1`}</M>,
            und (13.4) wird zu <M>{String.raw`|A_1 - A_2|`}</M>, am Maximum zu <M>{String.raw`A_1 + A_2`}</M>. Die Löcher
            sind also umso tiefer, je ähnlicher die beiden Amplituden sind. Bei <M>{String.raw`A_1 = A_2`}</M> löschen sich
            die Wellen vollständig aus.
          </p>
        </Note>
        <Note kind="hinweis">
          <p>
            Handschriftlich auf S. 277 zu den Spitzen der Gruppenlaufzeit: „Hier kommt es zu Intersymbolinterferenz ⇒
            viele Bitfehler bei Mobilfunk, ‚Krach‘ bei analoger FM.“
          </p>
        </Note>

        <Prose>
          <p>
            Dieselbe Überlagerung lässt sich auch im Raum betrachten (S. 278): Zwei ebene Wellen aus verschiedenen
            Richtungen <M>{String.raw`\vec k_1`}</M> und <M>{String.raw`\vec k_2`}</M> ergeben ein ortsfestes
            Interferenzmuster (13.8). Der Betrag hat parallele „Täler“, in denen sich die Wellen schwächen. Wer durch
            dieses Muster fährt, erlebt <strong>ortsabhängigen Schwund</strong> als zeitliche Pegelschwankung. Im
            Übungsskriptum (Bsp. 24) wird der Abstand zweier Schwundtäler <M>{String.raw`\lambda_S`}</M> geometrisch
            bestimmt.
          </p>
        </Prose>
        <Eq num="13.8" boxed tex={String.raw`\tilde{\mathbf{E}}(\vec r) = \tilde{\mathbf{E}}_1\,e^{-j\vec k_1\vec r} + \tilde{\mathbf{E}}_2\,e^{-j\vec k_2\vec r}`} />
        <Eq label="Übung Bsp. 24" tex={String.raw`\lambda_S = \frac{\lambda}{2\sin(\phi/2)}, \qquad \text{max. Schwundrate} = \frac{v}{\lambda_S}`} />
        <VizCard
          title="Welle 1 + Welle 2: Interferenzmuster und Schwund beim Fahren"
          eqs={["13.8", "Übung Bsp. 24"]}
          observe={[
            "Preset „Übung Bsp. 24“ (900 MHz, 45°, 2 dB, 60 km/h): λ_S = 0,435 m, maximale Schwundrate 38,3 pro Sekunde, Lochtiefe −18,8 dB – wie im Übungsskriptum.",
            "Drehe die Fahrtrichtung β auf 0°: Das Auto fährt entlang eines Tals bzw. Bergs, die Schwundrate geht gegen null (minimale Schwundrate im Bsp. 24).",
            "Vergrößere den Winkel φ zwischen den Wellen: Die Täler rücken zusammen (λ_S sinkt bis λ/2 bei φ = 180°).",
            "Im Modus „Momentanwert“ bewegen sich die Wellenberge, das Betragsmuster bleibt aber ortsfest.",
          ]}
          caption="Wellenrichtungen symmetrisch zur x-Achse (±φ/2), Welle 1 mit E₁ = 1. Die Schwundrate in Fahrtrichtung wird numerisch durch Abzählen der Minima von |E| aus (13.8) entlang der Strecke bestimmt. Animation in Zeitlupe."
        >
          <TwoWaveInterference />
        </VizCard>
      </Section>

      {/* ------------------------------------------------------------ 13.2 */}
      <Section id="13.2" title="Zeitvariante Zweiwegeausbreitung">
        <Prose>
          <p>
            Bewegt sich der Empfänger, wächst der Weg <M>d</M> mit der Zeit: <M>{String.raw`d = d_0 + vt`}</M>. Setzt man das
            in die Welle (13.9) ein, erscheint die Geschwindigkeit als Frequenzverschiebung (13.10). Der Empfänger sieht
            die Frequenz <M>{String.raw`f - v/\lambda`}</M>, die <strong>Dopplerverschiebung</strong> ist (13.11). Bewegt er
            sich unter dem Winkel <M>\gamma</M> zur Ausbreitungsrichtung, zählt nur die Komponente{" "}
            <M>{String.raw`v\cos\gamma`}</M> (13.12).
          </p>
        </Prose>
        <Eq num="13.9" tex={String.raw`\vec{\mathcal{E}}(t) = \vec E_0\cdot\cos(\omega t - kd)`} />
        <Eq
          num="13.10"
          tex={String.raw`\begin{aligned}\vec{\mathcal{E}}(t) &= \vec E_0\cdot\cos(\omega t - k[d_0 + vt])\\ &= \vec E_0\cdot\cos(t[\omega - kv] - kd_0)\\ &= \vec E_0\cdot\cos\!\left(t\left[2\pi f - \tfrac{2\pi}{\lambda}v\right] - kd_0\right)\\ &= \vec E_0\cdot\cos\!\left(2\pi t\left[f - \tfrac{v}{\lambda}\right] - kd_0\right)\end{aligned}`}
        />
        <Eq num="13.11" tex={String.raw`\Delta f_D = -\frac{v}{\lambda} = -f\cdot\frac{v}{c}`} />
        <Eq num="13.12" boxed tex={String.raw`\Delta f_D = -\frac{v}{\lambda}\cos(\gamma) = -f\cdot\frac{v}{c}\cos(\gamma)`} />
        <Prose>
          <p>
            Kommen zwei Wellen aus verschiedenen Richtungen, erhalten sie verschiedene Dopplerverschiebungen. Im Spektrum
            stehen zwei Linien bei <M>{String.raw`f_1`}</M> und <M>{String.raw`f_2`}</M>, im Zeitbereich entsteht eine{" "}
            <strong>Schwebung</strong> mit der Periode <M>{String.raw`1/|f_2-f_1|`}</M> (S. 280). Das ist derselbe
            Schwund wie beim Fahren durch das Interferenzmuster oben, nur im Frequenzbereich betrachtet.
          </p>
        </Prose>
        <VizCard
          title="Dopplerverschiebung und Schwebung zweier Wellen"
          eqs={["13.11", "13.12", "S. 280"]}
          observe={[
            "γ = 0° (Welle kommt von hinten) ergibt Δf_D = −v/λ, γ = 180° (von vorn) +v/λ, γ = 90° (quer) keine Verschiebung.",
            "Preset „Übung Bsp. 24“: Zwei Wellen unter 45° zueinander, Fahrt quer dazu. Die Schwebungsfrequenz |f₂ − f₁| = 38,3 Hz ist genau die maximale Schwundrate der vorigen Abbildung.",
            "Fast gleiche Einfallsrichtungen ergeben eng benachbarte Linien und eine langsame Schwebung: Der Kanal ändert sich nur langsam.",
            "Verdopple f₀ oder v: Alle Dopplerfrequenzen und damit die Schwundrate verdoppeln sich.",
          ]}
          caption="E₁ = 1, E₂ = 0,8. Der Träger f₀ ist im Zeitbereich nur symbolisch (stark verlangsamt) gezeichnet; die Hüllkurve |E(t)| ist der Betrag der Summe beider Zeiger."
        >
          <DopplerBeat />
        </VizCard>
        <Note kind="merke" title="Zusammenfassung (S. 280)">
          <ul>
            <li>Dopplerfrequenzen sind ein Maß für die Änderungsrate des Kanals.</li>
            <li>Die größte auftretende Dopplerfrequenz ist ein gutes Maß für die maximale Schwundrate.</li>
            <li>Rasche Phasenschwankungen beeinträchtigen den Empfang winkelmodulierter Signale.</li>
          </ul>
          <p>
            Folgen der Zweiwegeausbreitung: <strong>Schwund</strong> (zeit- bzw. ortsabhängige Einbrüche, frequenzselektiv)
            und <strong>Verzögerungsverbreiterung</strong> (Intersymbol-Interferenz, ISI).
          </p>
        </Note>
      </Section>

      {/* ------------------------------------------------------------ 13.3 */}
      <Section id="13.3" title="Mehrwegeausbreitung – Statistische Beschreibung">
        <Prose>
          <p>
            Bei vielen Streuern wird die Rechnung mit einzelnen Wegen unübersichtlich. Auf S. 281 werden deshalb acht ebene
            Wellen mit zufälliger Amplitude <M>{String.raw`A_i`}</M>, Richtung <M>{String.raw`\alpha_i`}</M> und Phase{" "}
            <M>{String.raw`\Phi_i`}</M> überlagert und das Gesamtfeld an vielen Orten statistisch ausgewertet. Ohne direkte
            Sichtverbindung (NLOS) sind Real- und Imaginärteil normalverteilt (13.13) mit der Varianz (13.14)–(13.16), die
            Phase ist gleichverteilt mit <M>{String.raw`p(\phi) = 1/2\pi`}</M>.
          </p>
        </Prose>
        <Eq label="Folie S. 281" tex={String.raw`\mathbf{E}_i(x,y) = A_i\cdot e^{-jk(x\cos\alpha_i + y\sin\alpha_i)}\cdot\exp(j\,\Phi_i)`} />
        <Eq num="13.13" tex={String.raw`p(E) = \frac{1}{\sigma\sqrt{2\cdot\pi}}\cdot e^{-\frac{E^2}{2\cdot\sigma^2}}`} />
        <Eq num="13.14" tex={String.raw`\text{Varianz} = \overline{E^2} - \left(\overline{E}\right)^2`} />
        <Eq num="13.15" tex={String.raw`\text{Varianz} = \overline{E^2} = \int_{-\infty}^{\infty} E^2\cdot p(E)\,dE = \sigma^2`} />
        <Eq num="13.16" tex={String.raw`\sigma^2 = \overline{\mathrm{Re}(\mathbf{E})^2} = P_m`} />
        <Prose>
          <p>
            Der Betrag <M>{String.raw`a = |\mathbf{E}|`}</M> ist dann <strong>Rayleigh-verteilt</strong> (13.17). Kleine
            Amplituden – tiefe Schwundeinbrüche – sind zwar selten, kommen aber immer wieder vor. Kommt eine direkte Welle
            der Amplitude <M>A</M> hinzu (LOS, S. 286), wird daraus die <strong>Rice-Verteilung</strong> (12.19). Das
            Leistungsverhältnis <M>{String.raw`K = A^2/2\sigma^2`}</M> beschreibt, wie stark die direkte Welle gegenüber den
            Streuwellen ist: <M>K = 0</M> ist wieder Rayleigh, großes <M>K</M> ergibt eine schmale Glocke um <M>A</M>.
          </p>
        </Prose>
        <Eq num="13.17" boxed label="Rayleigh-Verteilung (NLOS)" tex={String.raw`p(a) = \frac{a}{\sigma^2}\cdot\exp\left[-\frac{a^2}{2\sigma^2}\right]`} />
        <Eq
          num="13.18"
          label="Mittelwert, quadratischer Mittelwert, Varianz, Medianwert"
          tex={String.raw`\begin{aligned}\overline{a} &= \sigma\sqrt{\tfrac{\pi}{2}}\\ \overline{a^2} &= 2\sigma^2\\ \overline{a^2} - (\overline{a})^2 &= 2\sigma^2 - \sigma^2\tfrac{\pi}{2} = 0{,}429\,\sigma^2\\ a_{50} &= \sigma\sqrt{2\cdot\ln 2} = 1{,}18\,\sigma\end{aligned}`}
        />
        <Eq num="12.19" boxed label="Rice-Verteilung (LOS)" tex={String.raw`p(a) = \frac{a}{\sigma^2}\cdot\exp\left[-\frac{a^2 + A^2}{2\sigma^2}\right]\cdot I_0\!\left(\frac{aA}{\sigma^2}\right)`} />
        <Eq num="12.20" tex={String.raw`\text{quadrat. Mittelwert}\quad \overline{a^2} = 2\sigma^2 + A^2`} />
        <Eq label="Leistungsverhältnis (S. 287)" tex={String.raw`K = A^2/2\sigma^2`} />
        <VizCard
          title="Simulation: Überlagerung von N ebenen Wellen"
          eqs={["S. 281", "13.13", "13.16", "13.17", "13.18", "12.19", "12.20"]}
          observe={[
            "Mit N = 8 wie auf S. 282–284: Re(E) und Im(E) folgen der Gaußkurve (13.13), |E| der Rayleigh-Verteilung (13.17). Simulierter Mittelwert und Median stimmen mit σ√(π/2) bzw. 1,18σ aus (13.18) überein.",
            "Setze N = 1 oder 2: Dann ist das Feld weder gauß- noch rayleighverteilt – erst die Überlagerung vieler Wellen erzeugt die Statistik.",
            "„LOS wie S. 286“ (A = 5): Re(E) wird zweihöckrig und passt nicht mehr zur Gaußkurve, |E| folgt der Rice-Verteilung (12.19) um A. Die Phase ist nicht mehr gleichverteilt.",
            "„Neue Zufallswellen“ würfelt Amplituden, Richtungen und Phasen neu: Das Muster ändert sich, die Verteilungen nicht.",
          ]}
          caption="Gebiet 12λ × 4λ, 19 200 Orte. Streuwellen mit A_i zwischen 0,6 und 1, α_i und Φ_i gleichverteilt. Gaußkurven mit der Varianz der jeweiligen Komponente (13.14)–(13.16); σ der Amplitudenverteilung aus dem quadratischen Mittelwert, (13.18) bzw. (12.20). Senkrechte Linien: Mittelwert ā (durchgezogen) und Median a₅₀ (strichliert)."
        >
          <PlaneWaveStatistics />
        </VizCard>
      </Section>

      {/* ------------------------------------------------------------ 13.4 */}
      <Section id="13.4" title="Kleinräumiger und großräumiger Schwund">
        <Prose>
          <p>
            Auf S. 288 werden drei Mechanismen unterschieden, die sich im Empfangspegel überlagern: (1) die
            Leistungsabnahme mit <M>{String.raw`d^{-n}`}</M>, (2) großräumiger Schwund durch Abschattung, der den
            lokalen Mittelwert <M>F</M> um den Gebietsmittelwert <M>M</M> streuen lässt, und (3) kleinräumiger
            Schwund (Rayleigh-Fading) innerhalb von etwa 10λ … 40λ um den lokalen Mittelwert.
          </p>
        </Prose>
        <Sub id="13.4.1" title="Leistungsabnahme mit der Entfernung vom Sender">
          <Prose>
            <p>
              Die Dämpfung ist im Freiraum proportional zu <M>{String.raw`d^{-2}`}</M>, im Mobilfunkkanal bei LOS zu{" "}
              <M>{String.raw`d^{-n}`}</M> mit <M>{String.raw`n \approx 2\ldots3`}</M>, bei NLOS mit{" "}
              <M>{String.raw`n \approx 3{,}5\ldots5`}</M>. Bis zur Bezugsentfernung <M>{String.raw`d_0`}</M> gilt die
              Freiraumformel, danach fällt die Leistung mit dem Exponenten <M>n</M>.
            </p>
          </Prose>
          <Eq num="13.21" boxed tex={String.raw`\frac{P_e}{P_s} = G_s\cdot G_e\left(\frac{\lambda}{4\pi d_0}\right)^2\left(\frac{d_0}{d}\right)^n`} />
        </Sub>
        <Sub id="13.4.2" title="Großräumiger Schwund">
          <Prose>
            <p>
              Der lokale Mittelwert <M>F</M> (in dBm) ist um den Gebietsmittelwert <M>M</M> normalverteilt mit der
              Streuung <M>{String.raw`\sigma_F`}</M> in dB, also <em>lognormal</em> in linearen Einheiten.
            </p>
          </Prose>
          <Eq num="13.22" boxed tex={String.raw`p(F) = \frac{1}{\sigma_F\sqrt{2\cdot\pi}}\cdot\exp\left[-\frac{(F-M)^2}{2\cdot\sigma_F^2}\right]`} />
          <Prose>
            <p>
              <M>M</M>: Gebietsmittelwert in logarithmischem Maß (dBm oder dBW); <M>F</M>: lokaler Mittelwert in
              logarithmischem Maß; <M>{String.raw`\sigma_F`}</M>: Streuung des in dB gemessenen lokalen Mittels{" "}
              <M>F</M>.
            </p>
          </Prose>
        </Sub>
        <Sub id="13.4.3" title="Kleinräumiger Schwund">
          <Prose>
            <p>
              Der kleinräumige Schwund wird recht gut durch eine Rayleigh-Verteilung (NLOS) bzw. Rice-Verteilung (LOS)
              beschrieben – genau die Statistik aus 13.3.
            </p>
          </Prose>
        </Sub>
        <VizCard
          title="Drei Schwundmechanismen: d⁻ⁿ, Abschattung und Rayleigh-Fading"
          eqs={["13.21", "13.22", "13.17"]}
          observe={[
            "Zuerst σ_F = 0 und kleinräumigen Schwund aus: Alle Punkte liegen auf der Geraden (13.21), Steigung −10·n dB pro Dekade.",
            "σ_F erhöhen: Die Punkte streuen gaußförmig (in dB) um M, wie in (13.22). Dann kleinräumigen Schwund einschalten: Es kommen Einbrüche von 20–30 dB nach unten dazu.",
            "n = 4,5 und n = 2 vergleichen: Wie auf S. 289 fällt die NLOS-Messung viel steiler ab als der Freiraum.",
            "„Messstrecke“ zeigt S. 290 nach: Bei konstanter Entfernung wandert F langsam um M, der schnelle Rayleigh-Schwund sitzt darauf.",
          ]}
          caption="Simulierte Messpunkte (seeded). Lokale Mittelwerte F gemäß (13.22) gezogen; der kleinräumige Schwund entsteht wie in 13.3 als Summe von 8 Wellen mit zufälliger Phase."
        >
          <FadingMechanisms />
        </VizCard>
      </Section>

      {/* ------------------------------------------------------------ 13.5 */}
      <Section id="13.5" title="Bandbreitedefinition">
        <Prose>
          <p>
            Ob die Schwundlöcher stören, hängt von der Bandbreite des Systems ab (S. 291). Die Gesamt-Übertragungsfunktion
            ist das Produkt aus Kanal und System, <M>{String.raw`\mathbf{H}(f) = \mathbf{H}_K(f)\cdot\mathbf{H}_S(f)`}</M>,
            im Zeitbereich die Faltung <M>{String.raw`\mathbf{h}_K(\tau) * \mathbf{h}_S(\tau)`}</M>. Die Löcher von{" "}
            <M>{String.raw`\mathbf{H}_K`}</M> liegen im Abstand <M>{String.raw`1/\Delta\tau_{\max}`}</M>. Ein{" "}
            <strong>Breitbandsystem</strong> überdeckt mehrere davon, ein <strong>Schmalbandsystem</strong> sieht nur einen
            Ausschnitt, der als Ganzes schwindet.
          </p>
        </Prose>
        <Eq num="12.23" boxed label="Schmalbandsystem" tex={String.raw`B_S\cdot\Delta\tau_{\max} \ll 1`} />
        <VizCard
          title="Schmal- oder breitbandig?"
          eqs={["13.3", "13.5", "12.23", "Übung Bsp. 25"]}
          observe={[
            "2 Pfade mit Δτ_max = 20 ns (Übung Bsp. 25): Lochabstand 1/Δτ_max = 50 MHz. Mit B_S = 10 MHz ist das Band fünfmal schmäler als der Lochabstand (B_S·Δτ_max = 0,2).",
            "B_S = 200 kHz (Bsp. 25.6): B_S·Δτ_max = 0,004 ≪ 1 – das System ist schmalbandig, im Band ist |H_K| praktisch konstant.",
            "Mit 6 Pfaden (Δτ_max = 80 ns) liegen die Löcher dichter; bei B_S = 100 MHz fallen mehrere Löcher ins Band (breitbandig, frequenzselektiv).",
            "„Neue Pfadphasen“ verschiebt die Löcher, ihr mittlerer Abstand bleibt durch Δτ_max bestimmt.",
          ]}
          caption="Kanal-Übertragungsfunktion nach (13.3) mit K Pfaden, normiert auf ihr Maximum. Pfadamplituden √P_i mit zufälliger Phase. Die Einstufung „≪ 1“ ist hier als B_S·Δτ_max < 0,1 umgesetzt."
        >
          <BandwidthClass />
        </VizCard>
        <Note kind="merke">
          <p>
            Ob ein System als schmalbandig oder breitbandig zu betrachten ist, hängt nicht nur von der Systembandbreite
            alleine ab, sondern von der Systembandbreite gemessen an der Frequenzabhängigkeit des Kanals (Kasten auf
            S. 291).
          </p>
        </Note>
      </Section>

      {/* ------------------------------------------------------------ 13.6 */}
      <Section id="13.6" title="Zeitdispersion">
        <Prose>
          <p>
            Im Zeitbereich zeigt sich dieselbe Mehrwegeausbreitung als <strong>Zeitdispersion</strong> (S. 292): Jeder Pfad
            liefert eine verzögerte, gewichtete Kopie des Sendesignals, und der Empfänger sieht deren Summe. Sind die
            Laufzeitunterschiede vergleichbar mit der Symboldauer <M>T</M>, ragt jedes Symbol in die folgenden hinein
            (Intersymbol-Interferenz), und der Empfänger entscheidet falsch.
          </p>
        </Prose>
        <Note kind="pruefung" title="Übung Bsp. 25 (Indoor-Datenverbindung)">
          <p>
            Kürzester Pfad 5,1 m (17 ns), längster ca. 11 m (37 ns), also <M>{String.raw`\Delta\tau_{\max} = 20`}</M> ns. Man
            definiert (willkürlich), dass starke ISI ab einer Verzögerung von einer halben Symboldauer auftritt: Die
            minimale Symboldauer ist dann 40 ns, also höchstens 25 MHz Symbolrate. Der Lochabstand ist{" "}
            <M>{String.raw`\Delta B = 1/\Delta\tau_{\max} = 50`}</M> MHz.
          </p>
        </Note>
      </Section>

      {/* ------------------------------------------------------------ 13.7 */}
      <Section id="13.7" title="Statistische Parameter zur Beschreibung des Kanals">
        <Prose>
          <p>
            Um Zeitdispersion zahlenmäßig zu erfassen, wird die momentane komplexe Impulsantwort{" "}
            <M>{String.raw`\mathbf{h}(t,\tau)`}</M> zur Leistungs-Impulsantwort <M>{String.raw`p(t,\tau)`}</M>{" "}
            quadriert (S. 293). Ihr erstes Moment ist die mittlere Verzögerung, der „Schwerpunkt der Energie“, das zweite
            Moment die Verzögerungsstreuung.
          </p>
        </Prose>
        <Eq
          label="S. 293"
          tex={String.raw`\begin{aligned} p(t,\tau) &= |\mathbf{h}(t,\tau)|^2\\ \tau_m(t) &= \frac{\int_0^\infty \tau\,p(t,\tau)\,d\tau}{\int_0^\infty p(t,\tau)\,d\tau}\\ s(t)^2 &= \frac{\int_0^\infty \tau^2 p(t,\tau)\,d\tau}{\int_0^\infty p(t,\tau)\,d\tau} - \tau_m(t)^2\end{aligned}`}
        />
        <Sub id="13.7.1" title="Mittlere Parameter">
          <Prose>
            <p>
              Mittelt man über die Zeit, erhält man das gemittelte Verzögerungsprofil <M>{String.raw`P(\tau)`}</M> und
              daraus die mittlere Verzögerungszeit <M>{String.raw`T_m`}</M> („wann im Mittel der Schwerpunkt der Energie
              eintrifft“) und die mittlere Verzögerungsstreuung <M>S</M>. Für ein Profil aus einzelnen Pfaden werden die
              Integrale zu Summen über die Pfadleistungen.
            </p>
          </Prose>
          <Eq
            label="S. 294"
            boxed
            tex={String.raw`\begin{aligned} P(\tau) &= E_t\{p(t,\tau)\}\\ T_m &= \frac{\int_0^\infty \tau\,P(\tau)\,d\tau}{\int_0^\infty P(\tau)\,d\tau}\\ S^2 &= \frac{\int_0^\infty \tau^2 P(\tau)\,d\tau}{\int_0^\infty P(\tau)\,d\tau} - T_m^2\end{aligned}`}
          />
          <Note kind="hinweis">
            <p>
              Auf S. 294 steht im letzten Term <M>{String.raw`\tau_m^2`}</M>; gemeint ist das Quadrat der eben
              definierten mittleren Verzögerung <span className="whitespace-nowrap"><M>{String.raw`T_m`}</M>.</span> Die Abschnitte 13.5–13.7 sind im Foliensatz
              teilweise noch als 12.5, 12.5.1 und 12.6 gedruckt; hier sind sie fortlaufend nummeriert.
            </p>
          </Note>
          <VizCard
            title="Verzögerungsprofil, Verzögerungsstreuung und Intersymbol-Interferenz"
            eqs={["S. 292", "S. 293", "S. 294", "Übung Bsp. 25"]}
            observe={[
              "Ziehe einen späten Pfad weiter nach rechts: T_m wandert kaum, S und Δτ_max wachsen deutlich.",
              "Bei R = 5 MHz (T = 200 ns) bleiben alle Echos innerhalb eines Symbols, das Summensignal ist sauber.",
              "R = 25 MHz entspricht der Grenze aus Bsp. 25 (T = 2·Δτ_max). Bei R = 100 MHz ist Δτ_max länger als ein Symbol – das Summensignal zerfällt und es entstehen Bitfehler.",
              "Wenige späte, schwache Pfade machen wenig ISI; erst wenn viel Leistung spät ankommt (großes S), wird es kritisch.",
            ]}
            caption="Pfadamplituden √P_i (p = |h|²), alle in Phase; Entscheidung über das Vorzeichen des Summensignals in der Symbolmitte. Das Summensignal ist auf die Summe der Pfadamplituden normiert."
          >
            <DelayProfileISI />
          </VizCard>
        </Sub>
      </Section>

      <Questions
        items={[
          {
            q: "Wann ist ein System bezüglich des Schwundes schmalbandig und wann breitbandig?",
            a: (
              <p>
                Breitbandig, wenn mehrere Schwundlöcher innerhalb der Systembandbreite liegen: Verschiedene
                Frequenzbereiche schwinden unabhängig, der Schwund ist frequenzselektiv. Schmalbandig, wenn das
                Übertragungsband als Ganzes schwindet, d. h. die Bandbreite viel kleiner ist als der Frequenzabstand der
                Schwundlöcher: <M>{String.raw`B_S\cdot\Delta\tau_{\max} \ll 1`}</M> (12.23).
              </p>
            ),
          },
          {
            q: "Was ist ein Weibull-Plot und wie sieht darin eine Rayleigh-Verteilung aus?",
            a: (
              <p>
                Die Statistik der Empfangspegel (Unterschreitungswahrscheinlichkeit über der Empfangsleistung in dB) wird
                bei kleinräumigem Schwund recht gut durch die Rayleigh-Verteilung beschrieben. Trägt man die Messwerte in
                Weibull-Papier ein, erscheint eine Rayleigh-Verteilung als Gerade (vgl. S. 285).
              </p>
            ),
          },
          {
            q: "Welche Verteilung beschreibt den kleinräumigen Schwund bei NLOS bzw. bei LOS?",
            a: (
              <p>
                NLOS: Rayleigh-Verteilung (13.17); LOS: Rice-Verteilung (12.19) mit dem Leistungsverhältnis{" "}
                <M>{String.raw`K = A^2/2\sigma^2`}</M> (S. 290).
              </p>
            ),
          },
          {
            q: "Prüfungsbeispiel „Kanalmessung“: Gemessen werden Schwundlöcher im Abstand 500 kHz, 25,6 dB tief; d₁ = 2,2 km. Wie groß ist d₂, und um wie viel dB unterscheiden sich die Leistungen beider Pfade?",
            a: (
              <p>
                Aus (13.5): <M>{String.raw`\Delta\tau = 1/500\,\mathrm{kHz} = 2\,\mu s`}</M>, also nach (13.1){" "}
                <M>{String.raw`d_2 = d_1 + c\,\Delta\tau = 2{,}8`}</M> km. Lochtiefe:{" "}
                <M>{String.raw`(A_1-A_2)/(A_1+A_2) = 10^{-25{,}6/20} = 0{,}0525`}</M> ⇒{" "}
                <M>{String.raw`A_2/A_1 = 0{,}90`}</M>, d. h. etwa 0,9 dB Leistungsunterschied. Probiere das Preset in der
                ersten Abbildung.
              </p>
            ),
          },
          {
            q: "Übung Bsp. 24: Zwei Wellen bei 900 MHz unter 45°, 2 dB Pegelunterschied, Auto mit 60 km/h. In welchen Grenzen liegt die Schwundrate, wie tief sind die Löcher?",
            a: (
              <p>
                Minimal null (Fahrt entlang der Wellenberge), maximal{" "}
                <M>{String.raw`v/\lambda_S = 16{,}67\,\mathrm{m/s} / 0{,}435\,\mathrm{m} = 38{,}3`}</M> Einbrüche pro
                Sekunde. Mit <M>{String.raw`E_1 = 1`}</M>, <M>{String.raw`E_2 = 0{,}7943`}</M>:{" "}
                <M>{String.raw`(E_1-E_2)/(E_1+E_2) = 0{,}1146`}</M>, also −18,8 dB.
              </p>
            ),
          },
        ]}
      />
    </ChapterShell>
  );
}
