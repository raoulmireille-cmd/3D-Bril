/* De spellen achter de drie deuren van het startscherm.

   Nieuw spel toevoegen:
   1. Zet het spel in een eigen map, bijvoorbeeld  spellen/mijn-spel/index.html
   2. Kopieer hieronder een blok, plak het onder de laatste komma en pas de tekst aan.

   link  = map van het spel, of een ander adres op dezelfde website              */

/* RETROSPELLEN: elk blok is een diskette op het bureau in de zolderkamer.
   plaatje = tekening op het beeldscherm: 'schip', 'blokken', 'lampion', 'raket', 'komeet' of 'spook' */
const RETRO = [
  { spel: 'Sterrenstorm', soort: 'Ruimtegevecht', tekst: 'Vlieg de Reiger en houd de vijandelijke vloot tegen bij de grens.',
    link: 'spellen/sterrenstorm/index.html', kleur: '#d8412f', plaatje: 'schip' },
  { spel: 'Blokkenbak', soort: 'Puzzelspel', tekst: 'Stapel vallende blokken en maak lagen vol. Met een kleine en een grote bak.',
    link: 'spellen/blokkenbak/index.html', kleur: '#2f7de0', plaatje: 'blokken' },
  { spel: 'Lampionvlucht', soort: 'Vliegspel', tekst: 'Vlieg door de bergkloof, houd je vlam brandend en schiet de poorten open.',
    link: 'spellen/lampionvlucht/index.html', kleur: '#e08a2e', plaatje: 'lampion' },
];

/* DELFLAND: elk blok is een deur in de school.
   Horen meer spellen bij elkaar, zet ze dan met  delen  achter één deur (zie Cspe 2025 en Cspe 2026).
   kleur = kleur van de deur, thema = aankleding: 'keuken', 'zorg', 'ehbo', 'cspe2026', 'boerderij', 'blokken', 'ruimte' of 'gewoon' */
const DELFLAND = [
  { titel: 'Keukencontrole', tekst: 'Zoek de 8 fouten in de restaurantkeuken en kies de juiste oplossing.',
    info: 'HACCP en voedselveiligheid, 4 minuten', link: 'spellen/keukencontrole/index.html', kleur: '#d8351f', thema: 'keuken' },
  { titel: 'Cspe 2026', tekst: 'Twee opdrachten uit hetzelfde examenjaar. Kies welke je wilt oefenen.',
    info: 'Mens & Zorg, zorg op maat en EHBO (bb en kb)', kleur: '#1f4fbf', thema: 'cspe2026',
    delen: [
      { titel: 'Zorg op maat', tekst: 'Help meneer Van Leeuwen van zijn stoel naar de lift.', link: 'spellen/zorg-op-maat/index.html' },
      { titel: 'EHBO', tekst: 'Leg bij mevrouw Jansen een wonddrukverband aan.', link: 'spellen/ehbo-wonddrukverband/index.html' },
    ] },
  { titel: 'Cspe 2025', tekst: 'Twee opdrachten op zorgboerderij De Molenhoeve. Kies welke je wilt oefenen.',
    info: 'Mens & Zorg, zorg op maat en EHBO (bb en kb)', kleur: '#c98a1b', thema: 'boerderij',
    delen: [
      { titel: 'Zorg op maat', tekst: 'Help mevrouw Yilmaz uit bed, met haar vest en schoenen en naar haar stoel.', link: 'spellen/zorg-op-maat-2025/index.html' },
      { titel: 'EHBO', tekst: 'Verzorg de vinger van meneer Rijsdijk met een vingerbob.', link: 'spellen/ehbo-vingerbob/index.html' },
    ] },
];

/* EZRA: elk blok is een deur in de kamer van Ezra (hoogstens 6).
   thema = aankleding: 'sloop', 'nerd', 'tuin', 'golf', 'huis', 'spook', 'diepzee' of een van de thema's hierboven.
   The Great Reset heeft een eigen levelkeuze. Met #level-1 tot en met #level-5 achter de link opent meteen dat level. */
const EZRA = [
  { titel: 'The Great Reset', tekst: 'Sloop samen met Dad vijf levels: Vakantiepark, Nerd Revenge, De Tuinontwerper, Het Perfecte Leven en Het Oude Huis.',
    info: 'Sloopspel met 5 levels, 90 seconden per ronde', link: 'spellen/the-great-reset/index.html', kleur: '#a3143c', thema: 'sloop' },
  { titel: 'Haunted Arcade', tekst: 'Een verlaten speelhal, een zaklamp en één kast die nog brandt. Durf jij de munt erin te doen?',
    info: 'Horror uit 1986, 4 levels: eng', link: 'spellen/haunted-arcade/index.html', kleur: '#6b2a86', thema: 'spook' },
  { titel: 'Deep Signal', tekst: 'Een lekkend station op de oceaanbodem, een lichtgevend bos en iets groots dat naar je luistert.',
    info: 'Nereus-9, hoofdstuk 1: onderwateravontuur, spannend', link: 'spellen/deep-signal/index.html', kleur: '#0f6f80', thema: 'diepzee' },
];

/* Zoveel deuren heeft de school minstens (hoogstens 8). Lege plekken worden "Binnenkort". */
const MINSTENS = 3;
