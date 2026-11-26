/** Course structure — chapters as in the Skriptum / lecture slides (Wellenausbreitung VU 389.232). */

export type ChapterMeta = {
  n: number;
  title: string;
  topics: string;
  /** where the content comes from (for the source line on each chapter page) */
  source: string;
};

export const CHAPTERS: ChapterMeta[] = [
  {
    n: 1,
    title: "Einleitung",
    topics: "Dezibel & Neper · Leitungen vs. Freiraumausbreitung · Dämpfungsvergleich",
    source: "Folien Kapitel 1 (WS 2026/27)",
  },
  {
    n: 2,
    title: "Grundgleichungen",
    topics: "Maxwellsche Gleichungen · Ladungsfreiheit · komplexe Schreibweise · Poyntingscher Satz · Randbedingungen",
    source: "Folien Kapitel 2 (WS 2026/27)",
  },
  {
    n: 3,
    title: "Die homogene ebene Welle",
    topics: "Wellengleichung · Phasengeschwindigkeit · Wellenwiderstand · Energie & Poyntingvektor · Polarisation",
    source: "Folien Kapitel 3 (WS 2026/27)",
  },
  {
    n: 4,
    title: "Grenzflächen",
    topics: "Reflexion & Brechung · Fresnelsche Formeln · Brewster-Winkel · Totalreflexion · Metall · Parallelplattenleitung",
    source: "Folien Kapitel 4 (WS 2026/27), Parallelplattenleitung aus Gesamtfoliensatz",
  },
  {
    n: 5,
    title: "Oberflächenwelle",
    topics: "Zenneck-Welle · Quasileiter & Quasidielektrikum · Feldbilder · Wellenwiderstände · Skin-Effekt",
    source: "Folien Kapitel 5 (WS 2026/27)",
  },
  {
    n: 6,
    title: "Hohlleiter",
    topics: "Rechteckhohlleiter · TE/TM-Moden · Grenzfrequenz · Dispersion · Power Loss Method · Hohlraumresonator",
    source: "Gesamtfoliensatz S. 115–138",
  },
  {
    n: 7,
    title: "Koaxialleitungen",
    topics: "TEM-Feldbild · Leitungstheorie · Beläge · minimale Dämpfung · Spannungsfestigkeit · Zeitbereich",
    source: "Gesamtfoliensatz S. 139–158",
  },
  {
    n: 8,
    title: "Dielektrische Wellenleiter",
    topics: "Ebener dielektrischer Wellenleiter · Dispersionsgleichung · graphische Lösung · Feldbilder",
    source: "Gesamtfoliensatz S. 159–164",
  },
  {
    n: 9,
    title: "Streifenleitungen",
    topics: "Mikrostreifenleitung · effektive Permittivität · Analyse & Synthese · Dispersion · Verluste",
    source: "Gesamtfoliensatz S. 165–181",
  },
  {
    n: 10,
    title: "Wellen und Hindernisse",
    topics: "Streuung an rauen Flächen · Beugung am Schirm (Knife-Edge) · Fresnelzonen",
    source: "Gesamtfoliensatz S. 182–189",
  },
  {
    n: 11,
    title: "Antennen",
    topics: "Fernfeld · Rayleighdistanz · Richtdiagramm · Gewinn & wirksame Fläche · EIRP · Dipole · Impedanz",
    source: "Gesamtfoliensatz S. 190–245",
  },
  {
    n: 12,
    title: "Richtfunk, Pegelplan und Radar",
    topics: "Streckendämpfung · Rauschen · Pegelplan · JWST-Downlink · Radargleichung",
    source: "Gesamtfoliensatz S. 246–273",
  },
  {
    n: 13,
    title: "Mehrwegeausbreitung",
    topics: "Zweiwegeausbreitung · Doppler · Rayleigh- & Rice-Verteilung · Schwund · Zeitdispersion",
    source: "Gesamtfoliensatz S. 274–294",
  },
];

export const chapter = (n: number) => CHAPTERS.find((c) => c.n === n)!;
export const chapterHref = (n: number) => `/kapitel/${n}`;
