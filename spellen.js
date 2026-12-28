/* De spellen achter de twee deuren van het startscherm.

   Nieuw spel toevoegen:
   1. Zet het spel in een eigen map, bijvoorbeeld  spellen/mijn-spel/index.html
   2. Kopieer hieronder een blok, plak het onder de laatste komma en pas de tekst aan.

   link  = map van het spel, of een ander adres op dezelfde website              */

/* RETROSPELLEN: elk blok is een diskette op het bureau in de zolderkamer.
   Wat achter # in de link staat kiest het level in het spel.                    */
const RETRO = [
  { spel: 'Sterrenstorm', level: 'Level 1', tekst: 'Begin bij de eerste golf op hol geslagen speelgoed.',
    link: 'spellen/sterrenstorm/index.html', kleur: '#d8412f', plaatje: 'raket' },
  { spel: 'Sterrenstorm', level: 'Level 2', tekst: 'Begin bij golf 5: sneller, en ze schieten terug.',
    link: 'spellen/sterrenstorm/index.html#golf-5', kleur: '#f0b429', plaatje: 'raket' },
  { spel: 'Sterrenstorm', level: 'Kometen', tekst: 'Alleen kometenstormen. Hoelang houd jij het vol?',
    link: 'spellen/sterrenstorm/index.html#kometen', kleur: '#7a55c7', plaatje: 'komeet' },
  { spel: 'Blokkenbak', level: 'Kleine bak', tekst: 'Stapel blokken en maak lagen vol. 4 bij 4, om te beginnen.',
    link: 'spellen/blokkenbak/index.html#klein', kleur: '#2f9a8f', plaatje: 'blokken' },
  { spel: 'Blokkenbak', level: 'Grote bak', tekst: 'Stapel blokken en maak lagen vol. 5 bij 5, voor gevorderden.',
    link: 'spellen/blokkenbak/index.html#groot', kleur: '#2f7de0', plaatje: 'blokken' },
];

/* DELFLAND: elk blok is een deur in de school.
   kleur = kleur van de deur, thema = aankleding: 'keuken', 'zorg', 'blokken', 'ruimte' of 'gewoon' */
const DELFLAND = [
  { titel: 'Keukencontrole', tekst: 'Zoek de 8 fouten in de restaurantkeuken en kies de juiste oplossing.',
    info: 'HACCP en voedselveiligheid, 4 minuten', link: 'spellen/keukencontrole/index.html', kleur: '#d8351f', thema: 'keuken' },
  { titel: 'Zorg op maat', tekst: 'Help meneer Van Leeuwen van zijn stoel in de rolstoel en breng hem naar de lift.',
    info: 'Mens & Zorg, oefenen voor het cspe (bb en kb)', link: 'spellen/zorg-op-maat/index.html', kleur: '#1f4fbf', thema: 'zorg' },
];

/* Zoveel deuren heeft de school minstens (hoogstens 7). Lege plekken worden "Binnenkort". */
const MINSTENS = 3;
