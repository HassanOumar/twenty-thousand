// ───────── every word that is read during a fight, in one place. The rule: one line of a few words, only when it helps just then.
// Every sign and soldier has its few words on the page "How to play", too (WHO, pages/who.js).

// for whoever gets the same thing wrong again and again (pages/stuck.js). What just hit him has its words in ENDS (pages/end.js)
const TIP = {
  flag: 'Full flag: they attack',
  heart: 'Strike the heart!',
  hat: 'Get your hat back',
  shrine: 'Draw round it to heal',
  linefire: 'Close the ring!',
  dud: 'Nobody inside',
  bounce: 'Strike first, then dash',
  sweeper: 'They sweep your line away',
  shield: 'Draw round them',
};
// the large line at the top, by the text it is called with (say, pages/words.js). A danger says what to do; '' is not shown at all
const SAY = {
  'You are burning': 'Off the fire!',
  'The river rises': 'Out of the river!',
  'The dam breaks': 'Away from the river!',
  'The street will burn': 'Off the street!',
  'The sea is coming back': 'Get on a pier!',
  'A great wave': 'Get on a pier!',
  'The sea pushes from below': 'Off the red!',
  'The sea breaks the ice': 'Get on a pier!',
  'The mountain melts': 'Away from the stream!',
  'All rivers rise': 'Between the rivers!',
  'The snow comes down': 'Behind the wall!',
  'They are all round you': 'Dash out!',
  'The Emperor waits': 'To the throne!',
  'They know this place': 'Draw somewhere else',
  'Your line does not hold on silver': 'Water breaks your line',
  'The wind is rising': 'Snow covers your line',
  'A lamp burns': 'Light all the lamps',
  'The giant breaks in': 'Strike the heart!',
  'The giant looks up': 'Strike the heart!',
  'The giant sees nothing': 'Strike the heart!',
  'The flood throws the giant down': 'Strike the heart!',
  'Fireworks!': 'Strike the heart!',
  'The river falls': '',
  'The tower burns': '',
  'The sea is gone': '',
  'The ice breaks': '',
  'The gate stops the sea': '',
  'Full moon': '',
  'The ring runs along the river': '',
  'The fog lifts': '',
};
// what helps is a key: it stands below the line (on a phone the seal beats instead)
const SAY_KEY = { 'They are all round you': 'dash' };
// so often in a life is each of these lines shown: after that he knows it
const SAY_TIMES = 2;
