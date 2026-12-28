/* De lijst met spellen. Elk spel krijgt vanzelf een eigen deur op het startscherm.

   Nieuw spel toevoegen:
   1. Zet het spel in een eigen map, bijvoorbeeld  spellen/mijn-spel/index.html
   2. Kopieer het blok hieronder, plak het onder de komma en pas de tekst aan.

   link  = map van het spel, of een volledig webadres (https://...)
   kleur = kleur van de deur
   thema = aankleding rond de deur: 'keuken', 'ruimte', 'blokken', 'zorg' of 'gewoon'    */

const SPELLEN = [
  {
    titel: 'Keukencontrole',
    tekst: 'Zoek de 8 fouten in de restaurantkeuken en kies de juiste oplossing.',
    info: 'HACCP en voedselveiligheid, 4 minuten',
    link: 'spellen/keukencontrole/index.html',
    kleur: '#d8351f',
    thema: 'keuken'
  },
  {
    titel: 'Sterrenstorm',
    tekst: 'Schiet het op hol geslagen speelgoed uit de ruimte en verbreek je record.',
    info: 'Arcadespel, steeds moeilijkere golven',
    link: 'spellen/sterrenstorm/index.html',
    kleur: '#6a4bb0',
    thema: 'ruimte'
  },
  {
    titel: 'Blokkenbak',
    tekst: 'Stapel vallende houten blokken in 3D en maak lagen vol om ze te laten verdwijnen.',
    info: 'Puzzelspel, kleine en grote bak',
    link: 'spellen/blokkenbak/index.html',
    kleur: '#1f7681',
    thema: 'blokken'
  },
  {
    titel: 'Zorg op maat',
    tekst: 'Help meneer Van Leeuwen van zijn stoel in de rolstoel en breng hem naar de lift.',
    info: 'Mens & Zorg, oefenen voor het cspe (bb en kb)',
    link: 'spellen/zorg-op-maat/index.html',
    kleur: '#1f4fbf',
    thema: 'zorg'
  },
];

/* Zoveel deuren staan er minstens. Lege plekken worden "Binnenkort". */
const MINSTENS = 4;
