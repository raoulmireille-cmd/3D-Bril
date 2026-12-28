/* De spellen achter de twee deuren van het startscherm.

   Nieuw spel toevoegen:
   1. Zet het spel in een eigen map, bijvoorbeeld  spellen/mijn-spel/index.html
   2. Kopieer hieronder een blok, plak het onder de laatste komma en pas de tekst aan.

   link  = map van het spel, of een ander adres op dezelfde website              */

/* RETROSPELLEN: elk blok is een diskette op het bureau in de zolderkamer.
   plaatje = tekening op het beeldscherm: 'schip', 'blokken', 'lampion', 'raket' of 'komeet' */
const RETRO = [
  { spel: 'Sterrenstorm', soort: 'Ruimtegevecht', tekst: 'Vlieg de Reiger en houd de vijandelijke vloot tegen bij de grens.',
    link: 'spellen/sterrenstorm/index.html', kleur: '#d8412f', plaatje: 'schip' },
  { spel: 'Blokkenbak', soort: 'Puzzelspel', tekst: 'Stapel vallende blokken en maak lagen vol. Met een kleine en een grote bak.',
    link: 'spellen/blokkenbak/index.html', kleur: '#2f7de0', plaatje: 'blokken' },
  { spel: 'Lampionvlucht', soort: 'Vliegspel', tekst: 'Vlieg door de bergkloof, houd je vlam brandend en schiet de poorten open.',
    link: 'spellen/lampionvlucht/index.html', kleur: '#e08a2e', plaatje: 'lampion' },
];

/* DELFLAND: elk blok is een deur in de school.
   kleur = kleur van de deur, thema = aankleding: 'keuken', 'zorg', 'ehbo', 'blokken', 'ruimte' of 'gewoon' */
const DELFLAND = [
  { titel: 'Keukencontrole', tekst: 'Zoek de 8 fouten in de restaurantkeuken en kies de juiste oplossing.',
    info: 'HACCP en voedselveiligheid, 4 minuten', link: 'spellen/keukencontrole/index.html', kleur: '#d8351f', thema: 'keuken' },
  { titel: 'Zorg op maat', tekst: 'Help meneer Van Leeuwen van zijn stoel in de rolstoel en breng hem naar de lift.',
    info: 'Mens & Zorg, oefenen voor het cspe (bb en kb)', link: 'spellen/zorg-op-maat/index.html', kleur: '#1f4fbf', thema: 'zorg' },
  { titel: 'EHBO', tekst: 'Mevrouw Jansen heeft zich gesneden. Stel haar gerust en leg een wonddrukverband aan.',
    info: 'Mens & Zorg, EHBO-opdracht oefenen voor het cspe (bb en kb)', link: 'spellen/ehbo-wonddrukverband/index.html', kleur: '#12805c', thema: 'ehbo' },
];

/* Zoveel deuren heeft de school minstens (hoogstens 7). Lege plekken worden "Binnenkort". */
const MINSTENS = 3;
