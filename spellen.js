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
  { spel: 'Haunted Arcade', soort: 'Horror, 1986', tekst: 'Een verlaten speelhal, een zaklamp en één kast die nog brandt. Durf jij de munt erin te doen?',
    link: 'spellen/haunted-arcade/index.html', kleur: '#8a2f9e', plaatje: 'spook' },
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
   thema = aankleding: 'sloop', 'nerd', 'tuin', 'golf', 'huis' of een van de thema's hierboven.
   Wat achter # in de link staat kiest het level in het spel. */
const EZRA = [
  { titel: 'Vakantiepark', tekst: 'Verhuisdozen, tuinkabouters en een kas. In 90 seconden mag alles kapot.',
    info: 'The Great Reset, sloopspel met Dad: level 1', link: 'spellen/the-great-reset/index.html#level-1', kleur: '#4e9a3c', thema: 'sloop' },
  { titel: 'Nerd Revenge', tekst: 'Sloop de gamekamer en raak CTRL, ALT en DEL voor dubbele punten.',
    info: 'The Great Reset, sloopspel met Dad: level 2', link: 'spellen/the-great-reset/index.html#level-2', kleur: '#1f7a86', thema: 'nerd' },
  { titel: 'De Tuinontwerper', tekst: 'Een veel te perfecte paleistuin, een robotmaaier op hol en een sloopkogel.',
    info: 'The Great Reset, sloopspel met Dad: level 3', link: 'spellen/the-great-reset/index.html#level-3', kleur: '#2f7d4a', thema: 'tuin' },
  { titel: 'Het Perfecte Leven', tekst: 'Golfballen, een champagnetoren en een golfkar die het zwembad in rijdt.',
    info: 'The Great Reset, sloopspel met Dad: level 4', link: 'spellen/the-great-reset/index.html#level-4', kleur: '#d08a1c', thema: 'golf' },
  { titel: 'Het Oude Huis', tekst: 'Dozen, koffers en tegeltjes. Maar de doos BEWAREN blijft heel.',
    info: 'The Great Reset, sloopspel met Dad: level 5', link: 'spellen/the-great-reset/index.html#level-5', kleur: '#a3143c', thema: 'huis' },
];

/* Zoveel deuren heeft de school minstens (hoogstens 8). Lege plekken worden "Binnenkort". */
const MINSTENS = 3;
