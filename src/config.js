// Personalize everything here. The game reads from this file.
//
// How it plays: the envelopes shuffle, she picks ONE, a little plane flies,
// the envelope opens, and that city is where you're going. Then she sees the
// 4-day plan for it, picks the dates, and gets her boarding pass.
//
// To reset the game after testing, open the page with ?reset at the end of the URL.

export const CONFIG = {
  herName: 'Julia', // on the first screen ("Hello Julia") and the boarding pass
  fromName: 'Diegusu', // the signature

  // The opening: one page at a time, word by word. `kicker` is the big word at the top.
  // Each page moves on by itself once it's read; a tap moves it along sooner.
  intro: [
    { kicker: 'Well', line: 'Now you have seen the book with the start of our adventure' },
    { kicker: 'Well', line: 'Now we need to find out how we’re going to continue it' },
    { kicker: 'Well', line: 'There are 3 cities inside these envelopes' },
    { line: 'Which one is going to be first?' },
    { line: 'We don’t know yet' },
  ],

  // 4 days each: Friday to Monday
  weekends: [
    { id: 'jan22', label: 'Fri 22 – Mon 25', sub: 'January 2027', short: '22–25 JAN 2027' },
    { id: 'jan29', label: 'Fri 29 – Mon 1', sub: 'Jan – Feb 2027', short: '29 JAN – 1 FEB 2027' },
  ],
}

// One 4-day plan per place (Friday to Monday). Edit, reorder or add stops freely.
export const CITIES = [
  {
    id: 'vienna',
    name: 'Vienna',
    code: 'VIE',
    country: 'Austria',
    color: '#7C5414',
    stamp: 'WIEN',
    plans: [
      { day: 'Friday', time: 'Afternoon', text: 'Land, drop our bags, and the first melange of the trip' },
      { day: 'Friday', time: 'Evening', text: 'A giant Wiener schnitzel for dinner at Figlmüller' },
      { day: 'Saturday', time: 'Morning', text: 'Breakfast in an old Viennese coffee house, like Café Central' },
      { day: 'Saturday', time: 'Midday', text: 'The Belvedere, to stand in front of Klimt’s “The Kiss”' },
      { day: 'Saturday', time: 'Afternoon', text: 'Sachertorte with cream at Hotel Sacher' },
      { day: 'Saturday', time: 'Evening', text: 'Ice skating in front of City Hall (Wiener Eistraum is usually on by late January)' },
      { day: 'Sunday', time: 'Morning', text: 'A walk through the Schönbrunn Palace gardens' },
      { day: 'Sunday', time: 'Afternoon', text: 'St. Stephen’s Cathedral and the old town, then the Naschmarkt' },
      { day: 'Sunday', time: 'Evening', text: 'Cheap standing tickets at the State Opera, if we’re feeling fancy' },
      { day: 'Monday', time: 'Morning', text: 'The Prater and a ride on the giant Ferris wheel' },
      { day: 'Monday', time: 'Afternoon', text: 'One last coffee and cake, then home' },
    ],
  },
  {
    id: 'paris',
    name: 'Paris',
    code: 'CDG',
    country: 'France',
    color: '#2F4A7A',
    stamp: 'PARIS',
    plans: [
      { day: 'Friday', time: 'Afternoon', text: 'Land, drop our bags, and a café crème on a terrace' },
      { day: 'Friday', time: 'Evening', text: 'Crêpes in Montparnasse, then a walk through the Latin Quarter' },
      { day: 'Saturday', time: 'Morning', text: 'Warm croissants from a boulangerie, then up to Montmartre and Sacré-Cœur' },
      { day: 'Saturday', time: 'Midday', text: 'Get our portrait sketched at Place du Tertre' },
      { day: 'Saturday', time: 'Afternoon', text: 'The Musée d’Orsay (or the Louvre, your call)' },
      { day: 'Saturday', time: 'Evening', text: 'Dinner, then watch the Eiffel Tower sparkle from the Trocadéro' },
      { day: 'Sunday', time: 'Morning', text: 'Wander Le Marais and grab falafel on rue des Rosiers' },
      { day: 'Sunday', time: 'Afternoon', text: 'Thick hot chocolate at Angelina, then the Tuileries' },
      { day: 'Sunday', time: 'Evening', text: 'A walk along the Seine as the lights come on' },
      { day: 'Monday', time: 'Morning', text: 'The stained glass at Sainte-Chapelle, then Shakespeare and Company' },
      { day: 'Monday', time: 'Afternoon', text: 'One last pastry, then home' },
    ],
  },
  {
    id: 'london',
    name: 'London',
    code: 'LHR',
    country: 'United Kingdom',
    color: '#A3302A',
    stamp: 'LONDON',
    plans: [
      { day: 'Friday', time: 'Afternoon', text: 'Land, drop our bags, and our first fish & chips' },
      { day: 'Friday', time: 'Evening', text: 'Dinner in Chinatown and the lights of Piccadilly Circus' },
      { day: 'Saturday', time: 'Morning', text: 'Breakfast at Borough Market, eating our way through the stalls' },
      { day: 'Saturday', time: 'Midday', text: 'Walk the South Bank to the London Eye, Big Ben and Westminster' },
      { day: 'Saturday', time: 'Afternoon', text: 'Afternoon tea with scones and clotted cream' },
      { day: 'Saturday', time: 'Evening', text: 'A West End show, then dinner in Covent Garden' },
      { day: 'Sunday', time: 'Morning', text: 'Columbia Road Flower Market (it only happens on Sundays)' },
      { day: 'Sunday', time: 'Afternoon', text: 'A proper Sunday roast in a cosy pub' },
      { day: 'Sunday', time: 'Evening', text: 'The skyline from the Sky Garden (free, we just book ahead)' },
      { day: 'Monday', time: 'Morning', text: 'The British Museum (it’s free)' },
      { day: 'Monday', time: 'Afternoon', text: 'The colourful houses of Notting Hill, then home' },
    ],
  },
]
