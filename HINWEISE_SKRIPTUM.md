# Hinweise zum Skriptum

Diese Liste ist beim Bauen der Visualisierungen entstanden. Jede Formel wurde dabei gegen die Folien
nachgerechnet. Sie enthält:

- **Vermutliche Fehler**: Stellen, an denen die gedruckte Formel nicht mit den anderen Gleichungen
  derselben Folie, den Übungsergebnissen oder dem Fragenkatalog zusammenpasst.
- **Lesarten**: unklare handschriftliche Korrekturen und doppelte Gleichungsnummern.

Die App rechnet immer mit der Form, die konsistent ist, und weist auf der Kapitelseite mit einem
„Hinweis“ darauf hin. Bitte im Zweifel mit der Vorlesung abgleichen.

Seitenangaben: „Folie N“ bzw. „S. N“ wie auf der jeweiligen Kapitelseite zitiert. Kapitel 1–5 stammen aus
den Foliensätzen WS 2026/27, Kapitel 6–13 aus dem Gesamtfoliensatz.

## Vermutliche Fehler

| Kap. | Stelle | Beobachtung |
|---|---|---|
| 4 | Folie 45, „Θ₁ < Θ_B: Γ_TM > 0“ | gilt nur für n > 1; für n < 1 dreht sich das Vorzeichen (in der Fresnel-Abbildung sichtbar) |
| 5 | (5.5), E_x2 auf S. 57 | aus (5.4) und δ₁/k_x1 = δ₂/k_x2 folgt k_x2 ≈ −ωε₂√(ωµ₀/2σ₁)(1**+**j), nicht (1−j); sonst wäre H_y bei x = 0 unstetig und Re{T_x} zeigte aus dem Boden heraus |
| 5 | (5.12) „R/R₀ = X/X₀“ | widerspricht Abb. 5.4 (X/X₀ fällt, während R/R₀ steigt) |
| 6 | S. 127, f_G-Werte 6,63 / 13,17 GHz | (6.9) und die Tabelle auf S. 126 ergeben 6,557 / 13,11 GHz |
| 6 | Fragenkatalog Fr. 31 (3 × 1,8 cm, 10 GHz) | die Antwort nennt nur H₁₀; nach (6.9) sind auch TE₀₁, TE₁₁/TM₁₁ und knapp TE₂₀ ausbreitungsfähig |
| 6 | Übung 12, TM-Drahtregel „n gerade“ | passt nicht zu den aufgezählten Moden (dort m gerade) |
| 7 | S. 151, α_R ≈ ℝ□/(η r_a)·(1+x)/ln x | Einsetzen von (7.12) und (7.13) in R′/(2√(L′/C′)) gibt ℝ□/(**2**η r_a)·… |
| 7 | S. 155 „hinlaufende Welle U_r“ | gemeint ist vermutlich U_v |
| 7 | Fragenkatalog Q72 | „r_a/r_i verringern“ passt nicht zur Folienformel; wirksam ist, den ganzen Querschnitt bei festem Verhältnis zu vergrößern |
| 8 | S. 160, H_x1 = −j(k_z/k_x1)… | aus rot E = −jωµH (und analog zu H_x2) folgt +j; H_x wird daher nicht verwendet |
| 8 | S. 164, ω_g,m0 = (2m−1)π/N | N ist nicht definiert (nach (8.9): N = 2d√(ε₀µ₀(ε_r1−ε_r2))) |
| 9 | S. 179, ε′/ε″ = tan δ | Verhältnis gegenüber der üblichen Form vertauscht; nicht verwendet |
| 12 | JWST, L_v,s = 2,6 dB (Datenfolie) | der Pegelplan auf S. 262 nutzt 2,5 dB; nur damit ergeben sich 16,4 dBW |
| 12 | Übung 22, dBm-Werte | 6,43 kW = 68,1 dBm (nicht 70,5), 0,64 W = 28,1 dBm (nicht 30,5) |
| 12 | Übungsskriptum S. 51 (900 MHz-Pegelplan) | G_e = 10 dBi als Pfeil nach unten gezeichnet; richtig ergibt sich −13 dBm statt 7 dBm |
| 13 | S. 294, Formel für S² | endet mit „− τ_m²“, gemeint ist T_m² |

## Lesarten und Nummerierung

| Kap. | Stelle | Gewählte Lesart |
|---|---|---|
| 1 | Neper | Folie: ln(P/P_ref), Übung: Amplituden-Neper. Beides wird mit Hinweis erklärt |
| 2 | Folie 8, harmonische Maxwell-Gleichungen | überschriebene Nummern als (2.17a–d) gelesen |
| 2 | Folie 18/19, Helmholtz-Gleichung „(2.24)“ | kollidiert mit w_m (2.24); ohne Nummer gezeigt |
| 3 | S. 37, Nummern in 3.4 | (3.19) η, (3.20) jk_z, (3.21) R/X, (3.22) α/β wie im Beiblatt; die Eindringtiefe wird als „S. 38“ zitiert |
| 3 | S. 31 | Vorzeichenreihenfolge ±/∓ gegenüber S. 30 vertauscht; es wird die allgemeine Form von S. 28 benutzt |
| 4 | Kap. 4.1.2 | komplexe Permittivität heißt δ (nicht ε); Verlustparameter s = σ/(ωε) aus Fragenkatalog Fr. 23 |
| 5 | (5.3), handschriftliche Korrektur an k_z² | nur die eindeutige Form mit µ₁ = µ₂ = µ₀ verwendet |
| 6 | S. 118, TE H_y | handschriftliche Korrektur cos(mπx/a)·sin(nπy/b) verwendet |
| 6 | S. 137, E_y-Vorfaktor | als 2ωµ gelesen |
| 7 | Gleichungsnummern (7.5)–(7.15) | handschriftlich überschrieben, in aufsteigender Folge gelesen |
| 9 | S. 179, tan δ vs. tan θ | als Korrektur zu δ gelesen (wie in der Übung) |
| 9 | Abb. 9.3, S. 175 | Kurven abgelesen und als Tabelle hinterlegt (Methode laut Folie: „aus Abbildung bestimmen“) |
| 10 | Vorzeichen von h und v | (10.2) wörtlich: v > 0 ist Schatten; Folie 63/130 zählen h nach unten, daher gespiegelt |
| 11 | doppelte Nummern (11.11), (11.58), (11.66)/(11.67) | zusätzlich mit Seitenangabe zitiert |
| 11 | Übung 19, Mittelung | G·sinϑ über dϑ dφ wie in der Übung (ergibt MEG = 0,48) |
| 12 | Radargleichung S. 273 | überschriebene Nummern als (12.15)–(12.18) gelesen |
| 13 | Abschnittsnummern 13.5–13.7 | Folien drucken 12.5/12.6; die handschriftliche Nummerierung 13.x wird verwendet |
