# Twenty Thousand: how it is made

**You draw with fire through an army of clay soldiers. Close your line, and everything inside goes up in the shape you drew.**

One HTML file, no libraries, nothing loaded from outside, every picture and sound made by code.

The first half of this page describes the game, the second half (from "How the code hangs together" on) the code. Files are named without their folder: `weapons/ring.js` is `src/weapons/ring.js`. Both this page and [STORY.md](STORY.md) tell the ending.

## The four ideas

1. **The ring.** The hero always trails a line of gunpowder. When it crosses itself, the closed part burns round and everything inside explodes at once, in the shape that was drawn. A small ring is a small bang. A big one through a dense crowd breaks thousands. This is the main verb of the game: rings also ring bells, wake stone lions, open gates and bring down giants.
2. **The army builds giants out of itself.** Thousands of soldiers run together, climb on each other and become one body: a giant that walks, a serpent, a rolling wheel, a hand, a wave. Every blast knocks real soldiers out of it. A ring round its feet brings it down, and it breaks into the soldiers it was made of.
3. **The game is a living ink painting.** Black ink on old paper, and the hero is the only red. Fire brings colour: every explosion soaks pigment into the paper. After a night the battlefield is a painting that the player made by fighting. It goes into the gallery.
4. **Your rings come back in the sky.** After a night, the shapes you drew are shot up as giant fireworks, one star for every soldier you broke.

## The tale (told in pictures and very few words)

The Emperor was afraid of the dark, so he took all the colours of the world with him into his tomb, and with them the old firework master who could make light. Tonight his army of clay wakes. You are the master's apprentice. You go down through six painted places to bring back the colours, and your master. At the end the Emperor stands before you with a hundred thousand soldiers, and the truth is simple: he only wanted to see the fireworks once more. You give him the show. The soldiers stop, a hundred thousand of them, and look up.

No long texts, no talking heads. One short line at the start of a night and one at its end. The whole tale, scene by scene, is in [STORY.md](STORY.md).

## The six nights

Each is one round of 6 to 8 minutes, in its own old painting technique, with its own rule of the place and its own giant. Colour script: paper by day, then dusk, then deep indigo paper where fire glows gold, then morning.

| # | id | Place | Technique | The rule of this place | The giant (made of soldiers) |
|---|---|---|---|---|---|
| 1 | pit | The Pit | black ink wash on cream paper | ranks sleep until something wakes them | the Walker, a man of 3,000 |
| 2 | river | The Silver River | blue and green mineral paint, gold lines | rivers of liquid silver: soldiers need the bridges, your dash skims over it; the line does not hold on silver | the Serpent, swims and leaps |
| 3 | town | The Paper Town | red paper cut | houses and lanterns of paper burn and pass fire on; riders charge through the streets | the Lion, dances and pounces |
| 4 | wall | The Wall in the Snow | almost empty white paper, a little ink | snow slowly covers your line; towers shoot; the way leads along the wall | the Wheel, rolls over everything |
| 5 | harbour | The Harbour | wood print, waves with claws | the tide comes and goes and changes the ground; ships land new soldiers | the Wave, a flood of soldiers |
| 6 | palace | The Hall of Pearls | gold on black lacquer | a hundred thousand; the ceiling is a sky of pearls that fall | the Emperor's Hand, then the Emperor |

Beyond them: **the endless night** (all places, never ends), **tonight's night** (one seed a day, the same for everyone) and **challenges** (rules that make a night harder and pay more gunpowder; they are called vows in the code).

## Why play again

- Every round goes differently: choices of upgrades, pairs of upgrades that become something new, five firework makers who play differently, places with rules.
- **Badges:** 84 small goals, each with its own badge ("break 1,000 in one ring", "bring down the Walker without weapons"). Each gives something new: a maker, an upgrade, a powder colour, a challenge, a place, a mark for one's seal, a note from the master's book. Badges never give strength.
- **The workshop** gives strength: every night pays in gunpowder, won or lost, and it buys lasting steps on three shelves (Ring, Weapon, Me; weapons/shop.js). So every lost night helps with the next one, and the page after it says so.
- **The gallery:** every night leaves a painting. No two are the same. One key saves it as a picture.
- Records that people tell each other: biggest ring, most in one blow, fastest night.

### The curve: something new every 5 to 10 minutes for the first five hours

The times are calculated from the pace of the test players (about 6 rings and 600 to 800 broken a minute) and from an assumed win at the third to sixth try in each place. They are a guide, not a measurement.

| Minutes | What is new |
| --- | --- |
| 0 to 5 | The opening. First ring, sleepers, flag, red ground, sweepers, 50 and 200 in one ring (gold powder, an upgrade), first pair, first painting, first gunpowder |
| 5 to 15 | First step in the workshop after the first or second night, what one brings, tonight's night (3 nights out), Busy brush (Lightning), Quick hand (Figure eight), the Drummer (8,000 broken) |
| 15 to 35 | The Walker falls for the first time, the bell, smoking things, the first shapes: triangle, square, noodle (three more upgrades), second and third step in the workshop, first notes of the master |
| 35 to 45 | The Pit is won: a scene, the Silver River, the first three challenges, another scene. Who does not win it: 25,000 broken there open the River as well, |
| 45 to 60 | Bridges, sinking soldiers, the Serpent, two new kinds of soldiers, eight kinds met, the Kite flyer (40,000 broken) |
| 60 to 80 | The Twins (400 rings), Three hats begins, the river is won: two scenes, the Paper Town |
| 80 to 125 | Fire in the streets, the Lion, more challenges from Nights and Giants, 1,000 in one ring (rose powder), the town is won: two scenes, the Wall |
| 125 to 170 | Avalanches, towers, the Wheel, 25 nights out (a challenge), the last steps of the workshop, the wall is won: two scenes, the Harbour |
| 170 to 215 | The tide, the gate, ships, the Wave, the Dragon dancer (150,000 broken), the harbour is won: two scenes, the Hall |
| 215 to 275 | Lamps, the Hand, the last night: the boy, the last ring, the sky, the morning. The endless night opens |
| after | Endless night (10,000, five places, 30,000), nights with two and three challenges, five hats, six giants, 2,500 and 5,000 in one ring, a million |

The prices of the workshop stand in `PRICE` (weapons/shop.js). They are set so that the first step comes after the first or second night, a new one every one to three nights after that, and all fifteen only for somebody who has won most places. The clumsy test player loses the first night after 3 to 6 minutes without steps; with eight steps it is still alive after 7.

Between these stand the things that come by themselves: 11 pairs to find in the weapon book, 18 notes, 25 memories (one after every second lost night, kept with the paintings), seven secret badges, 24 marks for one's own seal.

- **The map grows.** A new player finds only the place, what one brings, the workshop and the next closed place. Makers, challenges, tonight's night, the endless night, badges, weapon book and paintings appear when they are first earned (`SHOWN` in pages/map.js).
- **What has just been won is felt at once:** a new upgrade can be chosen at once, a new place is what the big button after the night leads to.
- **The page after a night has almost no words:** the night as a picture, what broke him, how far he came, the powder, one large button. What could come next is found on the pages it leads to.
- **On the next day** the scroll shows how far one is, and tonight's night is another one. No daily tasks, no counting of days, nothing is lost by staying away.
- **To show others:** P saves the picture of the moment with a strip of paper under it, a painting is saved on its silk. Both carry the name of the game, the place, how many, the biggest ring and the player's mark (`signed` in pages/marks.js), and nothing about the person.

## Upgrades: a plan, not a lottery

Somebody who has played one night can say, without looking, what they carry, what each thing does and what they want next. These rules see to it:

1. **Always the same question.** Every choice shows three cards, always in the same place: left and red **Ring** (makes my rings stronger), middle and blue **Weapon** (fights when I strike), right and green **Me** (makes me stronger). If a kind has nothing left to give, its place stays empty.
2. **Few things.** In a night one carries at most two of each kind, and the six places can always be seen. When both places of a kind are full, its card only offers to grow one of the two: from then on nothing is random.
3. **Three steps, each a visible change.** Step 2 looks different from step 1 at a glance, step 3 is a new spectacle. In strength they are 1, 3 and 5.
4. **Few choices, each one matters.** The first comes after about 12 s, then one every 30 s or so, never less than 20 s apart. They wait for a calm moment. Whoever does not want to wait presses E.
5. **The goal is visible from the start.** A card shows all three steps, so that one can plan.
6. **Things that go together say so.** A pair needs one ring power and one weapon that are both carried, and is made as soon as both are at level 2. Every pair has a name and one sentence.
7. **One knows few things at first.** In the first nights only eleven exist (below). New ones are found through badges, one at a time.
8. **Weapons answer the hands.** No weapon does anything by itself: they fight for some seconds after a ring, a dash right through a blow or a heavy blow, and then only wait beside him. So one sees why a rocket flies: I did that.
9. **One brings something along.** From the second night on, one chooses one ring power and one weapon before the night starts, from what one has found.

| Ring | Weapon | Me |
|---|---|---|
| Double blast | Rockets (carried from the start) | Strong heart: up again once |
| Whirlpool | Circling blades | Great leap: striking out of a run he leaps among them |
| Longer line | Fire dragon | Dash: one more, leaves fire |
| | | Great brush: longer reach, a wave ahead |
| | | Living sparks: a ring leaves one |

**One thing, one picture, one colour.** Each thing is a painted object that can be recognised at the size of a thumbnail. The same picture and colour stand on the card, in its place at the bottom left, on the page after a night and in the effect itself. A place shows the object and its step, and flashes when the thing acts. Pause and the page after a night count the soldiers broken by each thing.

**Every thing can be tried** in the master's yard, from the book and from the workshop, also before one owns it: three blocks that stand still, a few shields, a captain who does not hurt. 1, 2 and 3 change the step at once. Nothing there counts.

### The workshop

Every night makes the next one easier, and that is visible and one's own decision:

- **Every night pays, won or lost.** What one broke is counted as *gunpowder* on the page after the night: rings pay double, a giant pays a sum of its own.
- **The workshop** is one page with three shelves in the known colours: **Ring** (longer line, wider blast), **Weapon** (the first weapon starts one step higher; brush and weapons hit harder and reach further), **Me** (one fall is forgiven, more health, a second dash). Five steps on each shelf, each with its old and new number. The first step on each shelf is the largest, so that one feels it in the very next night. A step can be given back at full price, so nothing can be bought wrongly for good.
- **The aim:** somebody who draws poorly wins the first night after about five or six tries, with the help of the workshop; somebody who draws well needs none of it. The later nights expect about two to three more steps each.
- **Badges give new things, the workshop gives strength.** One place for each.
- **The first nights always buy something** (`gift` in weapons/shop.js). The first night that ends pays at least 6,000: two first steps. The next three pay at least enough for the cheapest next step, with a gift of 4,000 at most.
- **The brushes** (fourth shelf, weapons/brushes.js) are for the later hours: they make nobody stronger, each asks for another way to play. One is in his hand, changing costs nothing.
  - *Round brush*, his own: the third strike knocks them all down.
  - *Broom* (15,000): slow and heavy, the third blow sweeps everybody in front of him together (shields stand fast) and draws half a ring round them; its beginning burns, and it closes as soon as he comes near it.
  - *Long reed* (30,000): long and thin, the third blow throws a whole row through the air to his feet, shields too. They lie there in one heap for two and a half seconds, and a gold circle says: now a ring.
  - *Fire brush* (60,000): he stands still, and the third blow throws a spark into his line, and all of it blows up. The longer the line, the wider. Draw a long line right through them instead of a circle. It needs 14 m of line.

## Style: the look

- The picture is painted, not lit. Few tones, clear shapes, brush edges that swell and break, paper grain that stays with the paper. Empty paper is good.
- **Red belongs to the hero, and on the ground to danger.** Green jade is what you collect. Vermilion, gold, indigo, malachite and rose are the pigments of the fire. The army is ink: grey to black, with a few marks to tell kinds apart.
- What must be readable in the thickest crowd: the hero, the line, what is dangerous, what can be collected. In this order.
- **On the ground every colour has one meaning** (docs/READING.md): gold = mine, draw here (the line, the dash ring, circles to draw round); red = get out, hatched, with a dark edge, it fills from the edge to the middle; ink arrows = they will run here; blue water = powder does not hold. Nothing else on the ground is red or has a clear round edge.
- **What happens to the hero is never told in red.** Little health: the colour drains from the edges of the picture, in the beat of the heart (`uLow`); a blow: ink splashes in from the edge (`uHurt`); without the hat: cooler and paler at the edges (`uCold`); right through: for half a second only paper and ink (`uThru`). Real red and gold keep their colour in all of these. The evening is amber and violet, never salmon.
- **Danger lies on the ground, under the figures.** A lane is one pull of a broad brush: dry streaks where they start, dark and wet where they arrive. Through the soldiers only its edge shows, over the hero nothing (night/omens.js).
- **A block stands out from the ground at every hour.** The outline is never as bright as the ground (`clearLine` in look/daylight.js: dark ink as long as the paper is light, then within two seconds light lines), and from dusk on there is light on heads and shoulders.
- **The hero wears what he has won** (`look/journey.js`): pit a gold seam, river green lining, town lanterns on the scarf, wall plum blossom on sleeve and hat, harbour waves at the hem, palace the night with stars inside the coat. Trims and linings only: from afar he is red. Whoever draws him on paper asks `wearsIt('river')` and takes the colour from `JOURNEY`.
- **Each brush has its own body and its own stroke** (`weapons/hero.js` part 4, variants 4 to 6, chosen by `uTool`; `look/strokes-of-ink.js`): the reed thrusts and writes one thin line, the broom sweeps low and leaves split hairs and dust, the fire brush burns. A new brush: a new variant, a pose behind `uTool`, an entry in `TOOL_STROKE`.
- **His health bar is warm white on ink**, never red; what he has lost is dark.
- **A captain is found at one look**: the only one in armour of bone, half as tall again as a guard, a lantern on a pole on his back that lights the ground and throws his long shadow, a glaive longer than he is. `act` 0 to 0.42 raises it, held until 0.9 (the blade gathers light), down at 1; 1 to 1.5 he lifts it again. Tired (`daze`): on one knee, the blade on the ground.
- **One green heals** (`PIG.heal`, the same in every place, greener than malachite and jade): the shrine with its malachite roof, the gourd that burns green on top, its smoke. Smoke with a colour is `dyePuff`; `puff` is always dust and ink.
- **A fallen flag is dead at one look** (look/states.js): a grey rag trodden into the ground, without ring and red, gone after 8 s. White with a ring always means: a block that lives.
- **Only `pAct` has the hero, the captain and the shrine in it** (`HERO` in soldiers/figure-paint.js). The crowd is drawn with lean programs: whatever only one figure needs goes behind `HERO`.
- **The hero is thrown** (look/fight.js, `thrown`): his red cloth draws the arc, dust marks the line, for 0.4 s everything round him is darker (`uFall`); then he lies (`low` 1), pushes himself up on the brush on one knee (0.5) and stands.
- **At night the great stroke is moon silver and gold**, by day black ink and gold: the paper is dark then, as with the outlines.
- Words: a serif with a brush feel from the system fonts, sentence case, short and plain. Buttons are seals and paper, never glass, never grey boxes.
- Every important moment is a piece of theatre: closing a great ring slows time and lifts the camera to show the shape; a giant building itself takes over the picture.

## Rules for the feel

- **The picture stays calm and readable.** The player's own weapons never shake the camera. Only rare, great events move it, a little and slowly. No flicker, no glare over the crowd: a bang is short, clear and leaves the view free at once. If a scene is so full that one can't read it, show fewer effects, not more.
- First bang within 3 seconds, first ring within 20, first giant within 2 minutes. After losing, one key starts again at once.
- Every input answers in the same picture. 60 pictures a second on a laptop with integrated graphics, at 1920x1080. When something is too expensive, it is made cheaper, not removed.
- Difficulty comes from more and cleverer soldiers, never from unclear danger.

---

# How the code hangs together

## The picture (look/shaders.js, look/ink.js, look/daylight.js)

Shaders write colours of the screen, not light: `paper(p)` is the sheet with everything that has soaked in, `inkOn(colour, density)` a wash of ink over it, `fire(P, N)` thin gold firelight, `mist(P)` fades into blank paper. **Alpha is not transparency but "what belongs together":** where it changes, the last pass draws a brush outline (0 = ground, soldiers 0.3 to 1, things that must stand out 1.5 to 2.2). Blended things use premultiplied colours.
Five pigments: `PIG.vermilion, gold, malachite, rose, indigo`; `pigment(name or old rgb)`. `stain(x, z, r, pigment, strength)` leaves a burnt mark for good: scorched ink with a little gold, whatever the pigment (the painting of the night still shows the pigment; `stain(…, true)` soaks in the pure pigment, only for scenes). `onGround(pigment)` is the pigment as it may lie on the ground for a moment: no red, no rose; `decal(x, z, r, dust, soot, ember)`. By day fire is wet pigment, at night light (`uNit` 0 to 1).
The camera is about 32 m away at the start, 50 m late in the night; `camWish(d)`, called every step, asks for more. Two doors for scenes that are not the battle: `curtain(dt, al)` paints the whole picture itself and returns true; `camLead(cam, dt)` may change where the camera looks from. Both are null while one fights.

**The view turns by itself** (look/turn.js), so that nothing large stands between the camera and the hero. Ten times a second it looks along the way he will probably take in the next second and a half, and round him: what would hide him? If it is much, it looks for the smallest change of the view that shows him.
- The view gets steeper by 21 degrees (`turn.up`): from there one looks over most roofs, and no direction changes. Only when that is not enough does it also turn to the side (`turn.yaw`), by 32 degrees at most, near a giant by 19.
- It turns by at most 29 degrees a second, by 14 while the end of a ring is drawn, in a dash and on the way home. It begins and ends softly. Home it goes when he has been free for five seconds; for six seconds it does not turn to the other side. In scenes, on the title and at the end of a night it is at home. With `opt('calm')` it only gets steeper.
- What still hides him (he hugs the back of a long wall, or stands under a roof) stays whole: he is painted over it as a flat red shape (`turn.hid`, `uHid`), without the spot of paper behind him.
- **The keys steer in the picture**, but whoever runs straight on goes on straight while the view turns: the hand catches up with the view by as much as it moves (`steer` in engine/hands.js).
- What counts as tall is said by the place: `places.<id>.tall(put)`, see "A place". Lanterns, trees and ropes are left out: for them nothing turns.
- **The view is not always the usual one.** Whoever asks "is it in the picture?" uses `nearView(x, z, a, b)`, not `x - cam.x`; `turned(x, z)` makes a way in the picture a way on the ground, `inFrame` the other way round, `upView(m)` is the ground above the middle of the picture. Painted things must bear to be seen from 32 degrees to the side.

**What a night leaves behind** (src/story, src/pages/retold.js): `tale.rings`, `tale.way` are everything about the current night, `tale.book()` the 60 best shapes of the whole game. `nightShow.start(next)` plays the sky show after a won night, about 20 s (after a lost one the page comes at once; `showSize(result)` also knows two shorter shows, 7 and 12 s), `sky.shell({ … })` sends one shape up. The picture of a night is the drawing of pages/retold.js; `mounted(picture)` hangs it on a scroll, for saving. In the last scene nothing of the hero's weapons is left (`ending.quiet`) and the things of the orders sink into the floor (`ending.sink`). P (`moment.take()`) keeps the present moment as a file.

**The sky of a place** (`LOOKS` in story/sky.js): `kind` says what stands on the horizon and what the water is (0 mountains and a lake, 1 green hills and a silver river, 2 lit houses and a canal, 3 snow, the great wall and ice, 4 junks and the sea, 5 the palace hall without its roof); the colours are the air, the hills, the mist and the shore. The horizon is painted once per place (`mount(kind)`), water and air are in `pScene`.

**Scenes of the tale** (`story/stage.js`, `opening.js`, `before.js`, `after.js`, `ending.js`; what they tell is in docs/STORY.md). `stage.play('after-town', next)` paints a scene on the whole picture and calls `next()` once at its end; it works in every state, but no page may lie over it. `stage.on` is true meanwhile, `stage.skip()` or any key, click or touch leaves it at once. While it runs the world stands still (`stop`), the music goes on. A scene is an entry of `tales`: `{ title, mood, len, say: [[from, to, 'one short sentence', { at: [0–1, 0–1], size, dark, halo }]], cues: [[second, f]], draw(P, t, dt) }`; `P` paints (fills, brush strokes, light; described at the top of story/stage.js), `cast` has the figures, houses, hills, trees and fire (story/figures.js). `live: true`: the real battle runs behind the page (`P.world(1)`, `P.hole(x, y, r)`, `P.lead(f)` for the camera). `soft: true`: the player keeps the controls, for a short look at a giant.
- **A scene of several pictures** has `pics: [{ len, say: [[from, 'a sentence|second line']], cues, mood, draw(P, s, t) }]` instead of `len`, `say`, `cues` and `draw`; seconds count from the beginning of each picture. A key or a click goes to the next picture (`stage.next()`), holding it 0.7 s or Escape leaves (`stage.leave()`). Every sentence stays at least 4.5 s after it is written. `stage.paged` is −1, or 0 to 1 while one holds (the slip in pages/go-on.js shows it). A scene without `pics` runs slower while a sentence can be read.
- `stage.still(draw, wide, name)` paints one picture as a canvas (only while a page covers the battle), `stage.bound(name)` gives a scene ready to draw: `stage.still((P) => stage.bound('opening').draw(P, 8.3, 0.016), 900)`.
- By themselves scenes come only once per save, and only in the six nights: `opening` or `before-<place>` at `begin`, or there a memory (`MEMORY_AFTER`, story/memories.js) after the 1st, 2nd, 4th and 6th lost night, `after-<place>` as the first thing in `endShow`, `giant-<kind>` about 3 s after `giantrise` (later only its name; the camera for a new kind can be set in `ENTRY`, story/giants.js), `ending-boy` and `ending` round `skyEnding`. `stage.said` is true when a scene has just told what there is to tell.
- **The way down** (story/way.js): `wayDown(P, t, { won, free, line, at, walks, near })` is the aim of the game in one picture; `wayStill(wide)` the same as a canvas, how things stand now; `taleWayOn(next)` shows it once after every newly won place, before the map. It also hangs on the map and opens the page `story` (story/story.js: the story so far; a new scene needs a sentence or two in `RETOLD` there, and an entry in `TALE`).
- **What I know now** (story/learned.js): after a won night, once per place, the page `learned`: the way down with the colour that has come back, and one short line under it, `LEARNED[id]`.
- **Words in the fight** (story/voice.js): `voice.order(id, 'given' | 'stopped' | 'done')` is what the Emperor says to an order, in one of three voices (great and cold until the third night is won, then the boy, in the hall almost asking); `voice.captain()` gives `{ name, falls }`; `voice.HAT` the three lines about the hat. The orders are shown by the pages, the last words of a captain and the hat by story/night.js (events `captain`, `hat`).
- **Inside a night** (story/night.js): `whisper(name, text, wait)` writes one line of the tale at the next quiet moment, once in a lifetime. `SLEEVE` is the trail of the master's sleeve, one strip per place. **Traces** of the boy (places/traces.js) stand in every place without a word. `why` (story/why.js) gives every behaviour of the soldiers its reason in one sentence, for the page Who is who.
- `taleList()` → `[{ name, title, seen }]` for the pages, `lostLine()` → a line of the apprentice's memory after a lost night, or '' (every second time). `stage.note(text, seconds, { at, size, dark, halo })` writes one line over whatever is there. Never two things to read: it shows nothing and gives back false while cards are open or something is explained (but for `sure: true`), and whoever explains something calls `stage.noteOff()`. While a scene is on, also a giant's entrance, no cards open.
- Hidden test browsers start without scenes; `stage.auto = true` brings them back. `stage.hold(t)` stops a scene at second t (−1: go on).
- `night` 0 to 1 decides the look of a page, and the technique of the place (`style`) is on it too: silk in River, cut paper in Town.

**The two small moments (look/theatre.js):** a night begins on empty paper with the hero on it; a brush paints the place, colour runs in, the army is pressed into it rank by rank (2.7 s, faster as soon as the hero walks; the night already runs below it, nobody waits). Not after a scene of the tale. When the hero falls, only the ink drawing stays, with a red flower and the straw hat. Both are the function `theatre()` in the last pass and `stamped()` in the figures; `theatre.start() / fall() / stop()`.

**The end of the last night:** when the Emperor falls in the Hall of Pearls (`lastNight()`), nobody breaks any more: the army stands still. `skyEnding(next)` then gives the player one last, endless line; closing it (at least 110 m² inside; Enter draws it, and so does waiting) sends up the last ring and all of `tale.book()`, and the hundred thousand become the player's own shape in five colours. It ends on empty paper and calls `next()`. `ending.boy = { x, z }` is where the ring goes if nobody draws; `ending.list()` the short list of what was done in the whole game.

### Figures (soldiers/figure-paint.js moves and paints them, soldiers/figures.js builds them)

- `figures[kind] = { near, far, tiny }`: three meshes per kind of soldier (the smallest in soldiers/tiny.js). A new kind needs all three; without them it looks like a spearman. `clayMan(o)` builds the man, `kindGear[kind]` adds what he carries. Shapes are made with `loft` (rings from below to above), `tube` (a sleeve, a pole) and `net` (a surface).
- A vertex knows its **part**, which decides how it moves: 0 body, 1 2 legs, 3 4 arms, 5 head, 6 weapon, 8 skirt, 9 what the kind carries, 10 to 14 horse and bow string. It also knows its **material**: names in `MAT`, painted in `figure()`.
- Each soldier has 16 numbers (list at the top of soldiers/figure-paint.js). `act` (0 to 1) is what he does now: spear down and leaning forward, draw the bow, lift the shield, sweep, throw. **Below 0 he kneels** (−1 = a deep bow, his spear lies across his knees).
- **What one must see in half a second** (docs/READING.md):

| state | how it looks | what sets it |
|---|---|---|
| asleep | bare fired clay, warm, dust on the shoulders, head hanging, no gold line at night | `aw` 0 |
| waking | ink rises from the feet, he shakes off the dust, the head comes up | `aw` 0 to 0.25, takes 0.7 s by itself after `rouse(i)`; a value below 0 lets him wait |
| awake | full ink. From 0.25 to 1 `aw` only says how firmly he walks | **never set `aw` of somebody awake below 0.25**: he would look asleep |
| a block | upright, spears straight up, a flag in the middle | an entry of `drills` with `bearer >= 0` and `flag` 0 to 1 (look/states.js draws the flag) |
| about to charge | spears down, all lean forward, the flag is full and goes down too | `act` 1, `phase: 'stamp'` |
| kneeling | a deep bow, lower by a third, spears across the knees, the flag is lowered | `act` −1, `phase: 'kneel'` |
| about to break | bright cracks run over him from the feet up | `fl` 1 + k, k from 0 to 1 |
| shields locked | a wall of dark lacquer shields with a pale ring, heads behind it | `act` 2 (kind 0, set at once) |
| panic | weapon gone, both arms in the air | `act` 3 (set at once) |
| thrown | on his back | `low` 1, sinks to 0 while he gets up |
| captain (kind 11) | half as tall again, black and gold, a crimson crest, horns, the blade points at the hero | `act` 0 points, 0 to 1 draws back, 1 the blade comes down; `daze` = open, on one knee |
| the hero | three blows, on the ground, without the hat, embers | look/fight.js reads `strike`, `struck`, `hero.ember`, `hero.hat`, `hero.thrown`, `hero.down` |
| about to act | the lantern swells, glows red-hot and goes up; the buckets go up and swing out; the horse scrapes the ground (to 0.45), rears, and the lance comes down; the jar glows | `act` rises from 0 to 1 (kinds 1, 6, 8, 9) |
- `fellFlag({ x, z, a, flag, ring })` lets a flag fall over; with `ring` it burns. Event `woke` (number of the soldier) comes with every `rouse(i)`.
- Far from the hero there is only wash and hardly a line.

### Who plays (weapons/hero.js)

A maker is **a mesh plus eight colours**: `heroes[maker.id] = { mesh: heroMesh({ hat, keg, brush, more(m, M) }), colours: heroColours({ straw: [r, g, b, key] }) }`. Who has no entry looks like the apprentice. The hero is drawn last and in front of everything, on a small quiet spot of paper. Vermilion is theirs alone.

Outline keys (alpha): soldiers up to 1, special kinds and the hero up to 2.2, **from 2.3 up only the giants**.

### Movement and rings (look/strokes.js)

Flying and charging soldiers, the blades and the dash leave dry strokes by themselves. When a ring goes up, its colour floods the paper from the line inwards, in exactly the drawn shape, for half a second, and dries to scorched ink with veins of gold; `b.pig` chooses the pigment. `ring3()` is always gold, or dust for the blow of a giant.

Materials of dragons and blades (kind 14): 0 1 clay, 2 glowing eyes, 3 red, 5 jade, 6 ochre, 7 black. Of the world (place meshes): 0 ground, 1 2 4 walls and tops, 3 gold, 5 red cloth, 10 to 17 your own `mats`.

## The technique of a place (look/style.js)

`places.id.style = { use: 'cut', … }`. `use` names one of six finished techniques; whatever you leave out comes from there, so start with `use` alone and change little:
`ink` (pit), `mineral` (river), `cut` (town), `snow` (wall), `wood` (harbour), `lacquer` (palace). `setStyle(place.style)` applies changes at once (for trying things out).

| key | meaning |
|---|---|
| `skies` | the evening: a list `{ s, sun, paper, ink, lite, tint, line, nit, fire, sh }`, s = second of the night. From the second entry on, leave out what stays the same. `line` = colour of the outlines. `nit` 0 day to 1 night (fire is pigment or light); a place in the dark starts with `nit: 1` |
| `near`, `away` | in `skies`: the colour of the light on the side of the sun and on the other side of the picture; leave them out for a very slight warm and cool side |
| `morning` | one entry: how it looks after a win |
| `dark` | 0 to 1: how far everything that no light reaches disappears; who is awake keeps his outline |
| `snowcap` | 0 to 1: snow on heads and shoulders |
| `shards` | 0 to 1: how much of the broken stays on the ground (1). Under 0.4 no dust, only single dark shards (hall: 0.1) |
| `asleep` | how light the shoulders of a sleeping figure are at night, as a part of the sky's `lite` (0.92; above 1 is lighter) |
| `clay` | `[r, g, b]`: the colour of those who sleep; leave it out for terracotta |
| `robes` | three flat colours `[[r, g, b], …]` that the soldiers wear here |
| `sheet` | what it is painted on: `'paper'`, `'silk'`, `'cut'`, `'wood'`, `'lacquer'` |
| `line` | weight of the outlines, 1 as in the pit, 0 none |
| `dry` | 0 = a clean, even line, 1 = a brush that swells and breaks, more = drier |
| `wash` | 0 = even colour, 1 = clouds as in ink washes |
| `flat` | 1 = ink knows only three flat tones (wood print, paper cut), 0 = soft |
| `edge` | 1 = stains are flat shapes with a cut edge, 0 = wet washes |
| `rim`, `grain` | dark edge of the picture, grain of the sheet (1 as in the pit, 0 none) |
| `pigs` | other pigments in this place: `{ gold: [r, g, b], … }` |
| `mats` | your own colours for materials 10 to 17 of your `mesh()`: a list of `[r, g, b, key]`. They are shaded, shadowed and lit like everything else |
| `glsl` | your own GLSL before the two snippets: uniforms, functions |
| `each(C)` | called for every picture: put your own uniforms into `C` (`C.uTide = 0.3`); you may bind small maps to texture units 9 and 10 (`bindT(9, t)`, `C.uMine = 9`) |
| `ground` | GLSL that paints the ground (material 0) instead of the pit's stones. Leave it out for an empty sheet |
| `wall` | GLSL that paints walls, tops and everything with material 1, 2, 4 and 10 to 17 |

Both snippets are the inside of a function and change `f`: `f.c` colour under the ink, `f.ink` how much ink goes over it (0 none, 0.4 grey, 1.5 black), `f.key` outline group (a line is drawn where it changes; the ground is 0), `f.hold` how much pigment soaks in (0 to 1; silver and water: 0). Shade, shadows, embers, firelight and mist come on top by themselves.
- `ground` has `vec2 p` (metres; `p.y` is z), `in1` (1 inside the place, 0 beyond its edge), `g` (grain 0 to 1), and noise `vec4 a, b, w` of the size of 7, 53 and 23 m.
- `wall` has `P, N` (point, normal), `m` (material), `q` (metres on the surface), `lit` (0 to 1), `a, b, w`. A top is `N.y > .5`.
- Both may use everything in LIT: `sheet(p, g)` the bare paper, `paper(p, lod, g)` with all that soaked in, `inkOn(colour, ink)`, `fire(P, N, lod)`, `mist(P)`, `shad(P, N)`, `uT` seconds, `uNit`, `uPap`, `uInk`, `uLite`, `uDet` (noise). The same functions, and the uniforms `uFlat uEdge uWash uDry uLineW uGrain uSheet`, work in your own programs too (`prog` sets them by itself).

Keep the reds of a place dark (below 0.5) or pale: bright red is the hero. Painted circles on the ground are broken, pale and never move: a clear circle always means something. Nothing on the ground is bright gold but the signs.

The files of `src/` are plain scripts, one folder for each subject. `node tools/build.mjs [out]` joins them in the order of `src/order.txt` into one file, in one shared scope: a file may use at once what stands above it in that list, and inside functions everything. A new file has to be entered there (the build checks this). A name may exist only once (the build checks this). Readable code: `npx prettier@3 --print-width 150 --single-quote`, comments say why.

## Talking to other parts: `on(name, f, order)` and `emit(name, data)` (engine/bus.js)

| event | when | data |
|---|---|---|
| `reset` | a round (or the title) starts, the army is placed | `true` for the title |
| `begin` | the player starts a round | |
| `step` | every 1/60 s of game time | dt |
| `place` | a place was set | the place |
| `ring` | **a ring closed** | `{ poly: [[x,z],…], area, cx, cz, r, len }` |
| `ringblast` | the ring has gone up | the same plus `kills` |
| `ringdone` | a drawn ring and everything that came out of it is over (the last blast was 1.8 s ago) | `{ b, kills }`: the whole sum; until then it stands in `b.sum` |
| `shop` | something was bought in the workshop or given back | `{ shelf, step }` |
| `kill` | a soldier broke (only through `die`), sent for every single one: listen only with something tiny (else use `kills` or `dead`) | his place `i` in the list |
| `dead` | soldiers left the list in this step | how many |
| `strike` | a blow with the great brush begins | `{ x, z, a: atan2(x, z), n: 1 to 3, heavy, dur, hit: seconds until it lands, r, half }` |
| `struck` | the brush reaches them | `{ x, z, a, n, heavy, hits, broken, shield: the bearer it bounced off }` |
| `ember` | embers on the brush: 1 to 3, 0 = spent or gone out | `{ n, ring }` |
| `through` | he dashed right through a heavy blow at the last moment | `{ by }` |
| `hat` | the master's hat | `{ on, at: 'off', 'taken' or 'back', how: 'run', 'thief' or 'time', x, z }` |
| `bounce` / `stumble` / `dud` | a dash bounced off a block / a second dash without need / a ring round almost nobody | `{ x, z, a }` / `{ x, z }` / `{ b }` |
| `loose` | the hands let the weapons loose (third blow that hits, ring round ten or more, dash through a blow) | `{ x, z, n: so many weapons }` |
| `backstab` | he strikes in the middle of them and gets spears in his back; `hero.hemmed` climbs to 0.55 before | `{ x, z, a }` |
| `domino` | at the third blow one rank more of a block falls over backwards | `{ x, z, k: ranks so far, n: fell now }` |
| `three` | heavy blow, dash and ring within six seconds | `{ b }` |
| `linetorn` | a heavy blow has torn his line; it falls to ash from him outwards, 0.6 s | `{ x, z, n: metres }` |
| `lastbeat` / `again` | Strong heart: he falls and the world stands still, `LASTBEAT` seconds / he stands up, the ring bursts | `{ sec }` / `{ left }` |
| `shatter` | a frozen soldier bursts (Freezing ring) | `{ x, z }` |
| `linefire` / `lineout` | fire runs along the powder line to him / it is over | `{ x, z }` / `{ how: 'ring', 'let go', 'burst' or 'gone' }` |
| `dash`, `chose` (upgrade key), `fall` (hero), `win`, `end` (won?) | | |
| `winded` / `crash` | a giant is out of breath, his circle turns gold / the Wheel has run against a tower | `{ g, x, z }` |
| `toy` | the last fight goes on: `at` breaks, speaks, runs, builds, dark, again, breath | `{ at, n, of, kind, x, z }` (giants/toys.js) |
| `giantrise` / `gianthit` / `giantfall` | a giant begins to build itself / lost soldiers in this step / has hit the ground after falling | the giant (see "A giant") |
| `blow` / `heart` / `phase` / `plate` | a giant's blow begins its lift, its place moves with the object / the lamp in his chest / a new phase / his armour took it | `{ wait, x, z, r, by, last }` / `{ at: 'opens', 'struck' or 'closes', g }` / `{ g, phase }` / `{ g, left }` |
| `lights` | while drawing, before lights are sent: call `light(x,z,r,h,R,G,B,shadow)` | |
| `drawSolid`, `drawShadow`, `drawClear` | while drawing: draw your own things (solid / into the shadow map / with blending) | uniforms `C` / matrix |
| `blast` | from `explode()`: something blew up | `{ x, z, r, dmg, gen }` (one object, used again: copy what you keep) |
| `splash` | something hits the silver of the river: makes ripples | `{ x, z, r }` |
| `bridge` | a bridge over the silver broke | the bridge |
| `statue` | the clay Emperor in the pit | `{ at: 'cracks', wait }`, `{ at: 'breaks' }` after `wait` seconds, `{ at: 'rests' }` |
| `dam` | the dams of the Silver River | `{ at: 'holds', wait }`, `{ at: 'breaks' }` after `wait` seconds |
| `fuse` | a street of the Paper Town burns | `{ at: 'laid', wait }`, `{ at: 'lit', wait }`, `{ at: 'out' }` with the last blast |
| `housefire`, `housefall` | a paper house caught fire / has burnt down | the house |
| `beat` | music: every sixteenth, on time | `{ n, bar, strong }` |

| `chosenight` | the player has chosen a night; comes right before the place is set and the army is placed, also when the same night starts again | `night` = `{ id, maker, vows: [names], kind: 'night'\|'endless'\|'today', seed }` (also a global; `vow('name')` asks for one rule) |
| `setting` | a setting was changed | `{ name, value }`, read with `opt('sound')` |
| `rung` | something of the place was ringed | `{ id: 'tower' \| 'ship' \| 'gate' \| 'lamp' \| 'ox', left }` |
| `lamps` | a step of the reveal in the hall begins; 3 is the great one | `{ stage: 1 \| 2 \| 3 }` |
| `reveal` | the parts of the great moment in the hall; `over` always comes, also when it is cut short | `{ at: 'dark' \| 'light' \| 'silence' \| 'stamp' \| 'over' }` |
| `mountain` | the snow of the mountains breaks loose; in `wait` seconds it reaches the field (wall) | `{ wait }` |
| `beacon` | a beacon catches fire, the nearest first, the last one when they start to run (wall) | `{ x, z, r }` |
| `greatwave`, `wavebreak` | the one great wave: it breaks in `wait` seconds; now it breaks (harbour) | `{ wait }`, `{ x, z }` |
| `pearl` | a pearl has burst (hall) | `{ x, z }` |
| `avalanche` | loose snow has come down (wall); `great`: that of the whole mountain | `{ kills, great }` |
| `tide` | the sea (harbour) | `{ state: 'falls' \| 'low' \| 'calls' \| 'rises' \| 'high' }` |
| `goal` | a goal of the weapon book was reached | `{ id, name, text, metal, gives }` |
| `badge` | the badge of a goal hits the paper (in the night, or on the page after it): the moment for its sound | the same goal; `metal` 1 red seal, 2 bronze, 3 jade |
| `skyshow` | the sky show after a night | `'start'`, `'end'` |
| `retold` | something happens in the night told in ten seconds, on the page after it | `{ what, k }`: `'ring'` (k broken), `'seal'`, `'stopped'`, `'lost'`, `'giant'`, `'falls'` (a captain), `'end'` |
| `painting` | the drawing of the night is finished, at the end of the ten seconds (or a little after somebody went on) | `{ panel, info }`: a canvas 1320 × 1540; `info` = `{ id, kind, maker, kills, time, won, ring, when }` |
| `ending` | the last scene of the last night (story/ending-last.js) | `'draw'` the player draws the last ring, `'closed'`, `'open'` the roof goes, `'look'` the sky is there, `'great'` the last ring opens, `'colours'` back in the hall: the army gets its colours, `'over'` |
| `jade` | jade was collected | `{ v }` |
| `pair` | two upgrades have become a pair | its row in `COMBO`: `[ring, weapon, name, text]` |
| `acts` | a thing has just done something (at most twice a second) | `{ key }` |
| `debut` | a new thing or pair shows itself | `{ name, line }` |
| `feast` / `again` / `knot` | a ring over 400 / he got up again / linked rings go up once more | `{ n, b }` / `{ left }` / `{ n }` |
| `onbeat` | the drummer closed a ring on the beat | `{ n }` how many in a row |
| `knot`, `star` | a figure eight was closed / a ring with four or more sharp corners | `{ n }` |
| `uniforms` | before the army is drawn | uniforms `C`: add your own |

A new event belongs into this table.

### When something goes wrong (engine/bus.js, look/chip.js)

A night must never be lost to a fault. Four nets:

- **An error in one part does not stop the others.** `emit` catches what a listener throws, `safely(f, a, b)` does the same for a call; `step` and `draw` use it for their parts. The first time it is written to the console with its stack (`Fault in <where>`), after that only counted in `faults`. In `tools/sim.mjs` nothing is caught, so that a check fails.
- **The browser takes the graphics chip away** (driver restarted, laptop slept, too many pages): the night pauses, the save is written, and `keeping(gl)` makes everything again behind the same names. So write WebGL as always, with the `gl` of look/shaders.js. Only what was *painted on the chip* is empty then: whoever paints a texture once and keeps it listens to `chipback` and paints it again. 2D canvases: `paper.again(canvas, paint)`. If the chip does not come back within 14 s, a page says so, and "Again" begins anew with all badges.
- **The sound fails** (headphones pulled out, the browser's sound program overloaded), or its clock stands still for four seconds without a word: `renew` in sound/sound.js opens a new desk. The night goes on meanwhile.
- **The tab itself dies:** the save is written at every ring that counts, and the hidden test browser leaves a crash record in `%TEMP%/twenty-thousand-crashes` (nothing is sent anywhere) and prints `THE TAB DIED`.

## Words, choices, saves (engine/save.js, src/pages)

- `ringHit(x, z, n)` writes the number of a ring with a brush in the air over the place (x, z). It happens by itself on `ringblast` (not for `soft` rings), so nobody needs a second line at the top for a ring.
- **How it is said.** The reader knows little English, is tired and wants to play. Short everyday words; one or two sentences, twelve words at most; it says what one sees happen or what to do. No riddle where something has to be decided. Poetry only where nothing depends on it: the tale, the Emperor's words, names of badges, the master's notes.
- **One thing, one name:** *line* (of gunpowder; never powder) · *ring*, it *explodes*, its *blast* · *strike*, also as a noun: the third strike (never blow) · *dash* · *sparks*, three of them (in the code: embers) · *soldiers*, they *break* · *block*: soldiers who stand or run close together (never group, crowd, ranks) · *giant*: it, its feet, its *heart* (never lamp in the chest) · *gold circle*: draw round it · *red circle*, *red path*: get out · *order* · *jade* · *gunpowder*: what a night gives, for the workshop · *upgrade*, step 1 to 3 (never master) · *challenge* (in the code: vow) · *badge* · *health* · *map* (never scroll) · *today's night*, *the Endless Night*.
- `say(text, small)` one line in the middle of the top, with a smaller one under it if needed. The next one replaces it. (`shout` is another name for it.)
- `save.get('best.pit.kills', 0)`, `save.set(path, value)`, `save.add(path, n)`, `save.top(path, n)` (keeps the greater one, true if it is a record). Paths are words with dots. Put your own things under your own first word.
- `opt('calm')`, `opt('few')`, `opt('bright')`, `opt('sound')`, `opt('music')` (0 to 100), `opt('rumble')`: the settings.
- `endShow.push((result, next) => { …; return { skip() {} } })`: what is shown after a night, before the page with the numbers (sky show, painting). Call `next()` once at the end. `result` has `won, id, kind, maker, vows, kills, time, ring: { kills, poly }, rings, blow, best, fresh`.
- **The night in ten seconds** (pages/retold.js). `trace.now` writes down the night while it is played: the way four times a second, who broke where and when (at most 20,000), rings, orders, captains, giants. On the page after a night `retell(record, info)` runs it once more as a drawing from above: pale map from `solid`, the army as it slept, the way as a red line, rings in gold with their blot, orders as his seal (stopped: crossed out in gold; carried out: a grey stain), giants and captains that fall, the end as a red dot or gold rays. It uses at most about 16 ms of a picture and tells more slowly if that is not enough. Nobody waits for it: whoever goes on gets it finished in the pauses. It is the picture that is saved and hung in the gallery; its silk and its seals come from story/painting.js.
- `gallery.add(canvasOrBlob, result)` hangs a painting into the gallery (made small, at most 40 kept).
- `tense.of = () => ({ k, kind, name })` or `{ body, kind, name }`: the small scroll at the top of a night. `k` 0 to 1 is the way to the giant, `body` 0 to 1 what is left of him. It reads `giants` by itself.
- `hands.dir()` gives `[x, z]` of keys, stick or thumb; `hands.sign('dash')` the sign of a key as HTML; `hands.rumble(low, high, ms)`.
- `brush.stroke / write / wash` paint with a brush on any 2D canvas, `brush.write(g, 'The Pit', x, y, size)` writes in the game's own letters. `scenes.paint(g, 'pit', 2)` paints a place (1300 by 1000 units; 0 outline, 1 ink, 2 colour). `paper.sheet`, `paper.seal` make torn paper and seals.
- `facts` is what happened in this night (rings, biggest ring, dashes, …). `book` holds the goals: lines of data in `pages/book.js`; the player sees them as badges.
- **The weapon book** (`pages.list.book` in pages/sheets.js) shows every upgrade with its film (`UP[k].steps`) and every pair (`COMBO`). It fills itself: a new upgrade or pair appears there. Found pairs are saved as `pair.<name>` on the event `pair`.
- **Things are painted once** (pages/things.js): `thingPic(key, size, { master, ghost })` gives a canvas with the object of an upgrade (also `ring`, `maker`, `keg`, `jar-ring` …), clear at 28 pixels and at 300. Use it wherever an upgrade is meant, so that it always looks the same.
- **How to play** (pages/who.js): the first leaf is the game in six pictures. `WHO[id] = [name, sentence]` for every sign on the ground and every kind and state of soldiers, `SIGHTS[id](g, t)` its small moving picture. Whole sentences in easy words, about ten. A new sign or kind needs both, and a line in `MEET` (night/meet.js).
- **What the Emperor's orders need in a place** (places/orders-things.js, pictures in places/scenery-orders.js): `placeOrders('pit', { drum: drumOrder({ at: [[x, z], …], after }), cart: cartOrder({ ways, after, pig }), <own>: {…} })` at the end of the place's file. A drum tower that beats out its order drums on for the rest of the night; a gate through which a cart went stays shut and painted. `hittable({ x, z, r, n, hit, on })` is anything that breaks after n blows: a strike or a dash counts 1, a ring 2 (3 with all embers). Events: `thinghit`, `drumbeat { x, z, k }`, `drumbreaks`, `cartbreaks`, `statue { at: 'wakes' | 'sleeps' | 'throws' }`.
- **What a night leaves behind in river and town**: `silver.high` (0 to 2 m more water after `opendam`), `silver.pale` and `town.pale` (the pot of colour went through the gate: green or red fades from the place), `town.bright` (the great lanterns burn: brighter windows, and every 15 s soldiers unfold from a house). `cartOrder({ bars: true })` closes a street with the gate it leaves. Events: `sluice { at: 'opens' | 'stays' }`, `lamplit`, `unfolds`.
- **The colour is gone** (places/orders-things.js): when a pot goes through its gate, `fade(x, z)` sends a grey wave from there over the whole place (event `colourgone`). Half a minute later a part of the colour comes back, less after every pot. A painter joins in with `DRAIN` in front of the shader, `c = drained(c, P.xz)` before the fire light is added, and `uDrain: fading.now()`. Never drain signs, the army, the hero or lamps.
- **Where a cart sets out**: `cartOrder` looks along all its ways for a spot 26 to 42 m from the hero with about 20 s to the gate; with nothing within 55 m `can()` is false.
- **What a night leaves behind in wall, harbour and hall** (places/wall-order.js, places/harbour-order.js, places/palace-order.js): `wl.lit` (all beacons burn: the towers see 36 m instead of 25 and shoot sooner), `hb.black` (the black ship got away: more ships, more soldiers, until it is sunk), `pl.dark` (lamps near the hero go out and come back after 7 s). A pot of colour that got through: `wl.paint`, `hb.paint`, `pl.paint`, 0 to 1, gold on the wall, the sails, the pillars (`uGold`). Everything is empty again on arrival.
- **Round a wall** (engine/ways.js): whoever runs straight against something glides along it after 0.1 s, on the shorter side, until his way is free (`glide`; not if it is longer than 45 m). `wayTo(x, z)` is the point he has to run to first to get there, 16 m away at most and with nothing in between; the gold arrow (pages/order.js) points at it. Obstacles that touch each other should not make a corner that is open to the field.
- **At most 65,536 corners in one mesh.** `Mesh.done` reports a fault if there are more; otherwise triangles stretch across the whole place as a long bar.
- **`placeBlow(x, z, metres, by, damage)`** (places/place-tools.js) is the blow of a place: great avalanche and great wave 40 and 9 m, slide and pillar 30 and 6 m, arrow and pearl 20 and 2 m. It returns false if he went right through or was not hit; then the snow or the water does not carry him along either.
- **`orderMan(x, z, v, hp)`** (places/people.js): somebody an order needs (runner, porter, keeper), who can be struck and ringed. Looks of the towers, carts and gates in these three places: places/orders-look-snow.js.
- **The painted hills of the river** (places/painted-hills.js, picture in places/scenery-river-boards.js): boards on struts. Three blows, a giant's step (`trample`) or a heavy thing knocks one over; it falls away from the blow, crushes who stands there (`hillfalls { x, z, dir }`) and is no wall any more. Who stands behind one sees only its drawn lines, so rings and danger signs stay readable.
- **An order on the screen** (pages/order.js) reads `orders.now` and the event `order`: seal, the Emperor's words (`voice`), what to do (`ORDERS` in night/orders-words.js), a strip that burns down, a gold arrow to its place, the stamp at the end. `orderSign.list` goes into `result.orders`. `dir.captain` writes his name over his head.
- **The scroll at the top** reads from a giant `phase, phases, hp / max` (of this phase), `heart` (seconds open), and draws a red plate for every order that was carried out (`orders.kept`). A giant without `phases` still shows one circle for each ring.
- **Strike on every hand** (engine/hands.js): J, F, left button while running with the keys, short click with the mouse alone, X, Y or the right trigger, a finger on the right half. `hands.blow(true / false)` holds and lets go; `strike()` is asked in every step until it says true. On touch the dash has a seal of its own at the lower right.
- **A hint** (pages/meet.js) listens to `meet { id, x, z, r }`: an ink circle and a few words (`TIP` in pages/few-words.js). Nothing ever covers the picture. In a calm moment time runs slowly; while he draws, near red ground and with a giant on the field (`inTheThick()`) there is no circle and time goes on. The words always stand at the lower edge. Ask `meeting.free` before you send it. `tellTop` there says what the small scroll at the top means. An explanation whose matter is over by now is dropped and comes with the next one (`over`). `through` stays slow until the blow lands; in the last quarter second, the silence, the key lights up.
- **One paper at a time** (`meeting.freeFor(id)`, pages/meet.js): none while an order runs, for 3 s after a blast, for 8 s after the last one, and none that scolds while red is near. A ring that closes and an order clear away whatever stands there. The flag is the first thing explained. Exceptions: `through` at any time, `heart` right after a blast. Badges of the first night wait for the page afterwards.
- **One thing to read at a time**, the most important first: danger, order, explanation, hint, badge. A danger (`DANGER` in pages/words.js, and the cards `through` and `linefire`, `meeting.urgent`) sends everything else away, even the paper of the order for as long as it is read (`body.danger`; the gold arrow stays). Every other `say()` waits at most 2.6 s for its turn and is then not said; `stage.note`, hints and `meeting.free` stand back while something else is read (`saying()`). Who adds a new danger from a place puts its title into `DANGER`. Badges: at most one in 20 s, dropped after 30 s, the page after the night shows them all.
- **What hurts him badly again and again is explained** (`hurtBy` in pages/end.js): a hit of 9 or more counts, and at the second of the same kind in a row its few words from `ENDS` come in the first free moment.
- **What is at stake**: an order that is stopped gives what stands in `OUTCOME` (night/orders.js), one that is carried out gives the last giant a red plate, two at most.
- **No lesson for what he can already do** (`knows` in pages/meet.js, `stuck.managed` in pages/stuck.js): whoever does the thing while it is explained sends the words away, and the count of his mistakes begins again.
- **The first nights are quieter** (night/orders.js, only for a person): in the very first one no order before 75 s and none below 40 percent health; in the first three none while a giant stands. With less than half his health the hero is told about a shrine at once, even during an order.
- **Begin again** (settings, page `again`): one question, then the save is new but for sound, picture and keys.
- **The second face of a won place** (pages/map.js): `FACES[id] = { id, name, line }` (places/faces.js). `night.face` is '' or its id, own best numbers under `best.<place>-<face>.*`, pays half as much again (`FACE_WORTH`).
- **Nobody is taken for somebody who knows the game**: the steps (pages/steps.js) and hints hang on what is in the save only (`seen.*`, `foes.met.*`, `told.*`), so they come in whatever night is played first. `giantOpen(g)`: while a giant is out of breath, on his knee or his heart is open, no card, no title, no paper.
- **How a night ended** (pages/end.js): `hitHero(d, by)` keeps the reason of every hit; the page after a fall says the costliest one of the last seven seconds with a small picture, and draws the way to the last giant. A new kind of blow needs its word in `ENDS` or `ENDS_AS`.
- **Ring numbers** (pages/words.js): two at most, one word, small strokes for a row; none at the edge, over the cards, the counter, the scroll or an order (`ringShown`).
- **The workshop** (pages/shop.js) shows `shop` (weapons/shop.js); `NOTES` in the same file are the lines from the master's book, given by badges as `note.<id of the badge>`.
- **The yard** (pages/yard.js): `yard.open({ key } | { pair } | { brush }, back)` puts him with exactly that thing into a corner of the Pit by day, `yard.leave()` puts everything back and calls `back`. Buttons: `tryButton({ key: 'echo' })`, pressed with `tryIt(button, back)`. While `yardOn` is true nothing may count: no save (`save.aside()` keeps the real one, `save.back()` brings it back; settings changed meanwhile stay), no `begin`, `end` or `chosenight`, no fuse, orders, giants, cards, badges or hints. **Whoever keeps something outside of `save`, `night` and what `reset` clears asks `yardOn` first.** A new upgrade, pair or brush needs its line in `TRY` (what to do, ten words at most); if the soldiers have to come to him, also its name in `COMING`.
- **Art** (pages/art.js): everything that was painted, opened from the map. Places, heroes, soldiers and giants stand there alive behind a see-through page (`ART.<tab>.list()` says what there is, `show(q)` puts it there and says what the camera looks at); drag turns it, the wheel comes closer, the arrows go on. Weapons, badges, story and the player's own paintings lie on paper. What was not met yet is a question mark; "Show everything" lifts that.
- **Beside the game** (`aside` in pages/yard.js): the yard and Art both play in a copy of the save. `aside.go(back)` puts the night away, `aside.again({ id, face, maker, brush, army })` makes an empty place, `aside.back()` brings everything back as it was.
- **What one takes along** is chosen from the map: "Play as", "Start with" and "Make it harder" are three buttons that say what is chosen, each opens a page of its own (`CHOICE` in pages/choice.js). On the map only the chosen place has its name written, always at the same spot, and stands in the middle.
- **Making it harder** (challenges) is `VOWS` in the code. `challengeOpen(id)`, `nightWon()` in pages/book.js: none before the first won night, then three at once, the others with badges.
- **Marks** (pages/marks.js): `MARKS[id]` is a small red seal of the player's own, won with badges (`mark.<id>`), chosen on the page of paintings, stamped on every saved picture.
- `endShow.push((result, next) => …)` shows something before the page after a night. While it runs, or a scene, pages/go-on.js writes how to go on.
- What a goal gives stands at the end of its line. An upgrade named there (`up.burn`) stays locked until then; a new maker is `maker.<id>`.
- **The cards** (pages/cards.js): `levelUp()` shows what `offer()` gives. A card is `cardOf(key)` + the film `drawCard(ctx, key, t, w, h, next)`; also drawn at 90 by 60 pixels, so few and thick shapes. A choice locks for 0.42 s against a click in the heat, the number keys only for 0.12 s. In the first night the first choice waits until he has struck (40 s at most), and the cards of the first night and of the first three choices say only what a thing does; steps and pairs come after that.
- **Settings that change the picture** (pages/comfort.js): `calm` takes away every shake and flash, `few` two thirds of `part()` and `chip()`, `bright` marks the hero. Who adds a new kind of flash, shake or swarm of small things reads `opt('calm')` or `opt('few')` himself.
- **Files**: 14 saves · 85 words in a night, begin and finish · pages/brush.js, pages/paper.js brush, letters, paper, seals · pages/scenes.js the places as paintings · 87-b things painted once · pages/cards.js the choice · 84 the few words of a fight and when they are needed · 88-a the scroll itself and small sketches · 88-b weapon book and facts · 88-c map · 88-d after, pause, book, settings, text · 88-e paintings · 88-f title · 88-g badges · 88-h marks · 88-i workshop and notes · 88-j who is who · pages/steps.js first steps · pages/meet.js hints and what the small scroll at the top means · pages/comfort.js settings of the picture · 89-z how to go on · 90 hands. A new page: `pages.list.name = { make(arg), act?(what), back?(), leave?(), does: { … } }`, then `pages.open('name')`.
- **Badges** (pages/badges.js): every goal has one. Its name, metal and whether it is secret stand in the goal's line in `pages/book.js`, its picture is one small function in `PIC` under the same id. A new goal needs both. `badges.paint(goal, size, 'won' | 'open')` gives a canvas. The test player earns none.
- The goals listen to `ringdone` (how many a whole ring broke), `ringblast`, `giantrise`, `giantfall` (with `g.kind`), `pair`, `chose`, `onbeat` (`n` in a row), `goaldone`, `dash`, and at the end of a night. If you rename one of these, change it there too.
- `pages.at` is the page that lies over the battle (or null). `on('page', name)`.
- `onScreen(x, y, z)` gives `[X, Y]` in CSS pixels.

## The beat (sound/beat.js): the battle plays the music

- `onBeat(f, step = 1, most = 0.12)` calls `f` on the next beat, inside a step of the game. `step`: 1 a sixteenth, 2 an eighth, 4 a strong beat, 16 the start of a bar. It never waits longer than `most` seconds (0.12 is not felt as lag): then it takes a finer beat, or starts at once. Use it for rockets, blades, gongs, slams: `onBeat(() => volley(h.x, h.z, 3), 4)`.
- `beatIn(least, step = 4)` tells how many seconds of game time it is to the first such beat at least `least` away. Use it to choose the length of something that must *end* on the beat: a flight, a fuse, a wind-up: `const T = beatIn(0.35, 4)`.
- `on('beat', ({ n, bar, strong }) => …)` for things that pulse. After a choice of upgrades some beats are missing; don't count them, use `n`.
- `music.bpm` (92 to 128), `music.tension` (0 calm to 1 peak).
- All this also runs without sound and in Node.

**Sounds by name:** `snd.play(name, { x, v, r })`, `x` = place on the field (left/right), `v` = loudness 0 to 1, `r` = size. An unknown name is silent and harmless. Don't play a sound per soldier: kills are heard through the number of the broken, as one weight.

- Battle: `boom` (r), `whistle`, `zap`, `gong` (v), `bell`, `drum`, `slam` (the heaviest drum), `snare`, `wood`, `shield`, `crumble`, `bridge`, `crackle`, `whoosh`, `claw`, `blade`, `grind`, `shout`, `braam` (low brass, for a great danger), `danger`, `pick`, `dash`, `ready`, `hurt`, `level`, `choose`, `turn`, `tick`.
- Goals and places: `lion`, `kite`, `jar`, `shrine`, `skip`, `surge`, `paperfall`, `paperfire`, `lanterns`, `unfold`, `wind`, `avalanche`, `tide`, `pearl`, `lamp` (with r = 1 to 3: a row of lamps is lit, each a step higher), `crack` (r: dry clay tears), `beacon` (r = 1 far to 9 near), `wavebreak`, `lampsout`, `stamp` (a hundred thousand feet: once a night, no more), `temple` (the great bell, far away).
- Scenes: `brush` (r = seconds), `drip`, `powder` (r = seconds), `lampout`, `paperfold`, `hat`, `steps`, `eye`, `chime`.

**The score follows the night** (sound/score.js). Seven steps from a few drums to everybody; how far the night has come sets the least, the fight around the hero adds to it. Everything sounds heavy and low on purpose: no beeps, no cheerful runs. Help it with these events:

| event | when to send it |
|---|---|
| `horde` `{ wait, n, x, z }` | thousands will wake in `wait` seconds: silence, then stamping, horns and drums that grow. Take `wait = beatIn(5, 16)`, then it breaks loose on a bar line |
| `hordewake` `{ n }` | now they run: everybody at once |
| `giantsoon` `{ wait, main, kind, size }` | the same before `giantrise`, with a longer silence |
| `mood` `'calm'`, `'swell'`, `'peak'`, `'breath'` | the music leans that way for 14 s; `breath` is two bars of rest |
| `tale` `{ name, mood, len }`, `taletheme` `{ who, len }`, `taleend` | music for a scene (sound/tale.js): moods feast, dark, drain, alone, descend, place, find, turn, doubt, giant, emperor, end; who = master, apprentice, emperor, all, fifth |

The blast of a ring lands on the beat: the sound sets `dur` of the ring by a listener of `ring` (order 50). If you change `dur`, do it earlier (order below 50).

**After the night** (sound/after.js, `evening`). Won: the drums stop, a breath of silence, one low bell, a flute alone; with the sky show the battle's tune comes back half as fast, in low strings and men, in the scale of the evening (i VI, i III, VII III, VI i). Every shell (`evening.shell`) is a deep drum with a rain of sparks and makes the music fuller (`glow`), the greatest one opens it. Each won place adds one voice for good: choir, fiddle, horns, high strings, men who sing the tune, high choir with a bell. The page after it has slow chords only, no tune. Lost: a stroke, silence, four slow notes, then the drums of the army far away. **No runs of small bright tones, no plucked patterns, no merry chords in scenes and pages**: a low tone, one solo player, room. The master's motif is the first bar of the battle's tune (d a c a) that ends on the high d; the Emperor has the same bar with b flat and without its end.

**The night has an arc.** The whole loudness rises from the first drums to the last giant (`GROW` in sound/score.js), so what comes late has room to be great. The score is written in verses of 16 bars, each with a colour of its own (march, skins, bows, brass, lone, dawn); no level, colour and key stays the same for longer than about 40 s. Which instruments lead is drawn anew for every night.

**Great moments** (sound/wonders.js) answer to the events `statue`, `dam`, `fuse`, `mountain`, `avalanche`, `greatwave`, `reveal` and to the flags. Whoever sends one of them plays no sound of their own at that moment. `score.freeze(true)` with `snd.shut(true)` is the only real silence of the game.

**The fight** (sound/fight.js) listens to `strike`, `struck`, `ember`, `through`, `thrown`, `hat`, `blow`, `order`, `captain`, `panic`, `heart`, `phase`, `plate` and reads `dir.press`; the table at the head of the file has the fields. Send the event and play no sound of your own at that moment. What the player can learn from it:
- **When it goes quiet, a blow that can hit him lands in 0.24 s.** That is the time in which a dash goes right through; the pages teach it, so it must always be true, and it is silent at no other time. The silence hangs on the red sign on the ground: whoever warns with `omen()`, `warnRing()` or `warnLane()` has it for nothing, exact also when the game is slowed or the sign goes out. `soft` and `flood` signs have none. Blocks that run have no fixed second: the sound works out when they arrive. Something that throws the hero without a sign comes without a silence: don't do that.
- `blow` `{ wait, x, z, by }` together with a sign adds a swell from its side for the last two seconds and a heavier landing, also when it misses.
- `order` given: a deep drum from its place, at first every two beats, at the end every sixteenth. It stops by itself when `orders.now` is empty.
- `heart` opens: a bright pulse from the giant, twice as fast in the last two seconds. Hat off: the battle is behind a wall, only his heart is near.
- A ring cracks in silence (`crack`), the picture holds, and the bang falls on the moment in which it lets go (`break`, with `stop` seconds left).
- While a giant's `heart` is open the tune is silent and the strings climb a step with every phrase (`score.turn('open')`); when it closes the march is back with the next bar.
- `loose`: two war drums on the next sixteenth and at times a stroke of brass, fuller the more weapons there are. `hero.hemmed` rising: a rasp behind him that climbs, then `backstab`.
- A march that has gone on for half a minute gives way to drums or brass when the next group wakes.
- `wave` { kind: 'order' | 'rise' | 'fear', x, z, v }: is heard as it comes, passes over the hero and goes on: shields one after the other; a bow, breath and leather; a gasp and shuffling feet.
- The Pit in the rain: `bolt` 'comes' growls and crackles above what is tallest, 'strikes' tears; `waterrun` (bright for his own ring, deep for the lightning), `waterdone`, `giantbolt`. `colourgone`: every high tone leaves for ten seconds, the chord sinks away.
- Everything that has a place is heard from its side (`pan` of `snd.hit`, -0.7 to 0.7, also for sounds with two channels). In the dark of the last fight one finds the light by its breath.
- Second faces (sound/faces.js): in the fog the music stands behind it and opens beside a burning lamp, unseen blocks are heard from their side, every lamp has a tone one step higher; at the Festival the rows rattle (never more than thirty cracks a second) and rockets open far above.
- For 2.4 s after a real blow (`dir.struckAt`) nothing heavy can hit him (`heavy()`), so there is no silence then either.
- **What protects from a real blow:** a dash, and those 2.4 s. Light blows (`LIGHT` in weapons/hat.js: spears, shields, a bounce) and his own third strike or leap hold off only light blows (`hero.soft`: how much of `hero.inv` is of that kind).
- `retold` (the night as a drawing): brush on paper, very quiet, at most thirteen strokes a second; the music steps back 2 dB while it draws.
- `newcard`: the sound card was built anew after an error and its clock begins at 0 again. Whoever keeps a moment of `snd.now()` forgets it then.
- Second faces of wall, harbour and hall: `ice`, `meltwater`, `icebreak`, `icetide`, `silver` and `snd.play('floes')` in sound/faces.js. The silence before meltwater and quicksilver is counted to the hero (`streams` in sound/fight.js, reads thaw.runs, THAW.speed, hue.runs, HUE.speed).
- `nodash`: a dull knock, the dash is not ready.
- The silence before a blow ends when the blow is there, not when its sign is full. Blows that still have to run (`under: () => false`: the Wheel's run, the Wave's roll, the Hand's flick, the Emperor's sweep) and loose snow are worked out in sound/fight.js (`RUN`, `snow`): change their speed there too.
- `winded` (the ring round his foot is gold): a long breath that sinks and one clear temple bell, always the same; it means now. `crash`: the Wheel runs aground.
- The brushes (weapons/brushes.js): `rowpulled` draws everything in, then the heap falls; `halfring` one long scratch and a glint where it has to be closed; `lineset`: one thunder that runs away to both sides, however many `lineblast` come (nobody plays those); `lineblown` by the number of the broken; `leap`: up without weight, the ground answers. The broom sounds deeper, the reed lighter, the fire brush crackles.
- The Emperor's last fight (`toy`, sound/toys.js): between two toys no music, the armour falls, a light, his tune, thinner every time (men and horns, men, fiddle, flute) and never with its last note; `builds`: the soldiers climb, and on a bar line the music is back in the colour of the toy, higher each time (`score.toy(n)`). `dark`: only small feet, and once he hums. The last part falls back to the first key, and its tune breaks off. The missing note is in the ending.
- The end of a giant: `heart` 'white': no music, a slow great heart that beats with the one on the screen; 'struck': the blow, then 0.45 s of nothing; `giantbreaks`: he breaks from the heart outwards; `giantfall`: the ground answers and the march is back. Nobody else plays a sound there.
- `snd.still(sec, t)`: the whole battlefield holds its breath, not only the music (`snd.gap`). What rings ends, what was to begin inside stays away; only the hero's own hand is heard. Measured 13 to 25 dB below the battle. It belongs to blows that can hit him and to the fall of a captain, to nothing else: one that cries wolf is worth nothing.
- `snd.play('crunch', { x, v, r })`: a block marches over shards. v = how thick and near, r = how fast.
- `linebursts` { x, z }: one dry snap and a short hiss, always the same: his line is open there.
- `lastbeat` { sec } (Strong heart): nothing at all, one beat of a heart; `again`: everybody at once. `feast` is silent then.
- `captain` 'duel': one voice, and the ranks beat time on their shields; 'falls': one second of silence before `panic`; 'leaves': the march is back. `hordebroken`: the drums of `horde` stop at once. `roadout`: short and dry. `hordewake`: two bars of running feet.
- `domino` { x, z, k, n }: clay against clay, one rank after the other. `beaten`: the music falls down to the drum alone for seven seconds.
- `shatter`: thin ice, a step higher with each one in a row. `three`: three drums and a chord. `linetorn`: a crackle that runs away from him.
- `lamplit`, `unfolds` (town): soft, for they come often.
- `drumbeat`, `thinghit`, `drumbreaks`, `cartbreaks`, `hillfalls`, `statue` { at: 'wakes' | 'sleeps' | 'throws' }: the things of the orders. `bounce`, `dud`, `stumble`, `linefire`, `lineout`, `struck.shield`: what goes wrong is dull and short.
- `surge` { up }: a horn behind the ranks, and the music grows with `dir.push`; at the end the army kneels, and the music breathes for as long as they do.
- `dir.press` pushes tension and tempo up and lets small drums run between the great ones.

**Every thing has a voice** (sound/things.js): after `chose` it is heard once alone, after `pair` both; in the battle `acts` `{ key }` brings it back softly, and the softer the more of them speak. A new thing needs a line in `VOICE`; until then it sounds like others of its kind.

**Hear it without the game:** `node tools/listen.mjs` builds `tools/listen.html`: every place, every step, every event, every great moment, every thing, every instrument, and a whole night in one minute.

**Write down a whole night:** `node tools/night.mjs pit out 470` plays the real game with the bot in Node and writes the sound as `out/pit.wav` (with `.music.wav`, `.fx.wav`, and what the score did as `.json`). `--again` plays the same recorded night with the sound code of now, in about a minute: this is how two versions are compared. No browser is needed: `tools/card.mjs` is a sound card made of numbers (within 1 dB of the browser).

**Make the trailer again:** `node tools/trailer.mjs --sound=dist/twenty-thousand-trailer.wav --short=dist/twenty-thousand-trailer-short.mp4 --max=420` plays 30 directed shots in the real game picture by picture and writes `dist/twenty-thousand-trailer.mp4` (60 s) and a short one, in about five minutes. The shots are in tools/trailer-shots.js, `--peek=2 --shots=ring` only shows small pictures of one. The music is cut to the shots: silence at 19.5 and 44, blows at 20, 46 and 54, the title at 56.

## The army (engine/state.js, soldiers/army.js)

Columns, one entry per soldier `i < nA`: `px py pz` place, `vx vy vz` speed, `ux uz` where it looks, `ty` kind, `st` state, `hp`, `rad`, `sp` walking speed, `sd` its own random number, `aw` how awake (0 asleep, from 0.25 on fully awake, up to 1 at full pace), `dead`.
`st`: 0 asleep, 1 free, **2 part of a giant** (the crowd code leaves it alone: it neither walks nor is pushed; giants/bodies.js moves it).
A new column is made with `const mine = col(new Float32Array(MAXA))`, so that it moves along when soldiers change their place in the list. Use what `col` returns: it moves the array into the shared memory.
**A soldier's place `i` in the list changes from step to step**: the last one takes the place of a dead one, and the list is always being put in order, so that soldiers who stand together lie together in the memory (a third faster). Only soldiers of a giant (`st` 2) stay where they are, except when one dies. Who must remember a soldier over several steps keeps his number `who[i]`: `at[number]` is his place now, -1 when he is gone. Numbers are given out again after a few thousand deaths, so also check that he is still yours (`st`, or a column of your own).
Soldiers with `st` 2 do not walk, are not pushed and block nobody, but they are drawn, counted and found by `near()`. Hits still write into their `hp`, `vx vy vz` and `fl`: the giant reads that and decides who falls out (`st[i] = 1`, he then flies on with his speed).
`near(x,z,r,f)` finds soldiers. `hurt(i,dmg,kx,kz,up)`, `zone(x,z,r,dmg,force,up)`, `explode(x,z,r,dmg,force,col,gen)` break them.

### Twenty thousand who behave as one body (soldiers/one-body.js, soldiers/remains.js)

- **Waves.** `bodyWave(kind, x, z, size, from)` lets something run through all soldiers from one place outwards; the figure shader does it, so it costs the same for ten or for all. `order`: from the place of an order, 30 m/s, spears up and a light over the helmets, three beats. `rise`: from a giant that comes, 10 m/s, everybody bows. `fear`: from a great ring (60 broken or more), a fallen captain or giant and a stopped order: half a step back, shields up, weaker with the distance. The event `wave` says so to others.
- **The open space.** Round a hero with three embers and more than one strike in a row nobody dares to come closer than 2 to 3 m (`dread`); a blow that costs more than 3 health closes it for 4 s. One in eight comes all the same.
- **The field remembers.** Everybody who breaks leaves shards for the rest of the night, thicker where more fell: `strewn(x, z)` 0 to 1, `strew(x, z, n, wide)` to add or take away. It is one small picture of the whole place, not single bodies, and changes no fight. Marching blocks crunch over it, charges throw it up. When a night is won the camera goes up and shows it.

## The fast loops

Walking, sorting into cells, pushing, the way round the walls and choosing who is in the picture run in WebAssembly: `tools/army.c`, built with `node tools/wasm.mjs` into `soldiers/wasm.js` (which is part of the repository; only who changes the C file needs clang). All columns lie in that program's memory, so `px[i] = …` in JavaScript works as before. `soldiers/slow.js` does the same in plain JavaScript when there is no WebAssembly, or when the page is opened with `#slow`: change both.
To compare or to look for a mistake: `load({ slow: true })` in tools/sim.mjs. The two versions are not equal number by number. The same version is, in Node as in the browser, when the random numbers and the state at the start are the same (checked over a minute with 20,000 awake); in a normal browser the title has already played for a while, so rounds differ there.
A constant array that the C file needs too is made with `inMemory(Float32Array, 'name', length)` and a line in `ARRAYS` there.
Nobody pushes forward into a cell that is already packed (5 in a square metre), so a crowd stays 5 to 6 per m² at most, however large it is.

**What costs time.** All in one step of 100,000: pushing is half of it, so the rows far from the hero push only every second or fourth step (nobody sees it). A loop of your own over all `nA` soldiers in JavaScript costs 0.1 to 0.5 ms at 100,000: do an eighth of them per step (`for (let i = tick % 8; i < nA; i += 8)`). `near()` is cheap for small circles; for all in a large ring ask once, not once per weapon.

**What the picture costs.** Not the points, but the triangles, and for small ones the paint: each costs at least four times the whole paint shader. Therefore three shapes per kind, `figures[ty] = { near, far, tiny }` (about 800, 200 and 30 triangles); `detail` in look/draw.js says from which size on, and how many soldiers may have the better ones. The best one goes to the soldiers closest to the hero. The two simpler ones are painted once per corner: `pCorner` (soldiers/tiny.js) is made by itself from the sources of `pAct` (`actVS`, `actFS` in soldiers/figure-paint.js). For that these must stay without `discard` and `dFdx`.

**When it is too much** (look/load.js): when pictures are lost, the battle is painted into a smaller part of its buffers (`W × H` of `fullW × fullH`, down to 55 %) and fewer soldiers get the better shapes; both come back when all goes well. The canvas and the buffers never change their size during play: that costs 50 ms and more. A pass that draws the battle uses `W, H`; what draws on the whole window (words, frames) uses `fullW, fullH` or the page.

**No stumbling.** The chip builds a program the first time something is painted with it, and everything waits. `prog()` only gives the order, so that many are built side by side, and a picture of the battle waits for none: what a program is for stays away until it is there, or `{ until: another }` paints it meanwhile. Before the first picture of a place `risen()` in engine/clock.js waits for those that it needs. Whatever you paint once and keep (a texture) does wait; do that when the place is chosen. What appears only later in a night belongs into `warm()` (look/load.js), which orders it early and tries it out once. A test browser keeps built shaders from run to run: look for stumbling with `--fresh`. The same for textures, buffers and pictures on a canvas: not in the middle of a night.

**The start.** The page first paints a sheet of paper with a turning ring of ink (`#opening`), then its code begins. The title stands when its own programs are there; the rest follows behind it, a little in each picture. What takes more than 20 ms to make and is not needed at once: `chores.push(() => …)` (look/load.js). A canvas that is read back (`toDataURL`) or painted only once gets `getContext('2d', { willReadFrequently: true })`, else it waits up to half a second for the chip.

`SPEED=30 node tools/look.mjs dist/twenty-thousand.html tools/speed.mjs 1920x1080 --alone --max=60` shows what a picture costs part by part and what happened in the slowest ones (one moment per run, so that the browser is free again within a minute; `SPEED=giant`, `SPEED_PLACE=palace` and others: first lines of the file). Before a release: `node tools/look.mjs dist/twenty-thousand.html tools/allplaces.mjs 960x540 --max=120` goes through all six places and lists what the chip complains about; `tools/check.mjs` has no chip and cannot see it. A uniform that all programs share (`uClay`, `uNit` …) has one name for one thing: the build refuses the same name with two shapes. Never judge by the chip's time alone: a laptop's chip slows down when it has little to do.

## Behaviours in the hot loop (soldiers/army.js)

Column `mood` says what a free soldier (`st` 1) wants, `tx, tz` are its two numbers. Set them at any time; `add()` starts with CHASE. `sp` is his own speed. `moodSpeed[m]` (times `sp`) and `moodWeight[m]` (how hard he is to push) may be changed.

| mood | what he does | `tx, tz` | speed × | weight × |
|---|---|---|---|---|
| `CHASE` 0 | walks to the hero round the walls, swaying | – | 1 | 1 |
| `MARCH` 1 | keeps his line and walks in one direction, no swaying; give a rank the same `sp` | direction, length 1 | 1 | 2 |
| `HOLD` 2 | goes to a point and stays, comes back when pushed, looks at the hero | the point | 1 | 2 |
| `CHARGE` 3 | takes a run-up and storms straight on; a wall or the edge ends it: he becomes CHASE | direction, length 1 | 2.6 | 4 |
| `KEEP` 4 | keeps his distance (archers): comes nearer if farther than `tz`, steps back if nearer than `tx`, else stands, looks at the hero and shifts a little | nearest, farthest | 1 | 1 |
| `FLEE` 5 | away from the hero round the walls | – | 1.25 | 1 |
| `RUN` 6 | runs to a point, there he becomes HOLD (giants gather their soldiers with this) | the point | 2 | 1 |
| `STAND` 7 | stands still (stunned, or looking up at the sky) | – | 0 | 1 |

MARCH, HOLD, RUN, KEEP and FLEE walk along a wall that is right in front of them; only CHASE and FLEE (and KEEP, coming nearer) know the way round.

## A place (places/place.js)

`places.id = { name, half: 64, boxes, pillars, start: [x,z], ranks?(), mesh?(), step?(dt), … }` and `setPlace(id)`. `boxes` are `[x, z, half width, half depth, height]`, `pillars` `[x, z, radius, height]`. `half` is 64, 96 or 128 (metres from the middle to the edge). While a place is set, `HALF`, `GW` (cells in a row, 2 × half), `CC` (all cells) and `ARMY` follow it: never write 64 or 128 yourself. `army` is the number of soldiers (20,000 if left out, at most 100,000; for more than 39,000 the place must have `half` 96, for more than 88,000 `half` 128).
After a change to `boxes` or `pillars` call `walls()` (10 ms), or `walls(x, z, r)` for only a part of the field (0.5 ms; never take anything out of the lists then, put it at x = 900). `ground(part)` gets `[x0, z0, x1, z1]` in cells in that case. `ground()` of the place is called at the end of it: there you may write into `solid` (one entry per cell of 1 m, `clampCell(x, z)`): 3 or more means that soldiers look for a way round, but nothing holds them back when they are pushed in (water).
In shaders `uHalf` is half the width of the place, `am(p)` finds a ground point in the light and shade maps (they follow the camera in large places), `gm(p)` in maps of the whole place (marks on the ground).
`tall(put)` (optional): what is wide and high enough to hide the hero, for the camera: `put(x, z, half width, half depth, height, yaw, from)`; `from` is where a roof begins under which one can walk. What is drawn counts, not the box one runs against. It is asked again after every `walls()`.
`jump` (metres, optional): a dash passes over boxes and pillars that are not higher. `field` (metres, optional): the blocks of the ranks stand on squares of this size (`findSquads`).
`ranks()` returns `[x, z, key, guard?]` for the sleeping soldiers, `key` = the order in which they wake.

### The river and the town, for those who fight there (places/place-river.js, places/place-town.js)

Each of these nights has one great moment that belongs to it. The night scripts call it with the scene `'moment'` (`place.moment()`); the picture draws back by itself so that one sees the hero and what happens (`lookAlso(x, y, z)` in places/scenery-statue.js: call it in every step as long as both shall be seen).

- **Pit, 303 s, `king.begin()`:** the clay Emperor cracks, leans, breaks on the ranks in front of him; his head rolls along a red lane to the hero and stays there as a rock. A `trample` near him or the last giant (`giantrise`) sets it off too.
- **River, 236 s, `breakDam()`:** the rivers fall, a red band shows how far the wave will come (4.4 m over the banks), then the dams break. The wave runs south with 17 m/s, takes bridges and everybody in its way along, and is gone after about 20 s. Meanwhile `silver.at` gives the higher river.
- **Town, 236 s, `lightFuse()`:** the street nearest to the hero (not the one he stands in) shows red for 3.4 s, then a spark runs along it with 9.5 m/s and the houses on both sides go up.

Pit: the walls are 16 short pieces (`pitWalls` in places/place.js) with round ends; blocks of 15 by 15 stand on fields of 12.2 m. `places.pit.finds` (chariots, horses, jars, pines) stand at the ends of the walls and block the way; everything in `pillars` topples on `trample` and stands again on `reset`. River: a ring round one of the four oxen (`silver.oxen`) sends a wave down its river (`silver.surge`), again after 40 s. Town: `trample` presses a house flat. Scenery is built with `Scenery` (places/scenery-kit.js); `sculpt` (places/scenery-sculpt.js) turns a formula of melted balls, limbs and blocks into a mesh, for everything made of clay.

- **River:** `silver.at(x, z)` metres from the bank (more than 0 = in the silver), `silver.on(x, z)` true where one sinks in (a whole bridge is land), `silver.flow(x, z)` the current, `silver.streams` (`pts` every 2 m from the spring to the mouth, `w` half the width) for everything that swims, `silver.bridges` and `breakBridge(b)`, `silver.surge(stream, from)` a wave runs down. Silver is `solid` 3; soldiers in it stand at `py` -0.85, wade at a third of their speed and are carried away. A `place.noPowder(who)` that returns true means: no gunpowder can be laid there.
- **Town:** `town.houses` (`st` WHOLE, BURNS, GONE, RETURNS), `town.ignite(house, x, z)`, `town.heat(x, z)` the fire that reaches this place, `town.streets` long straight ways for riders. What has burnt is open ground and unfolds again after about a minute. `boxes[k]` belongs to `town.houses[k]`; a burnt house has its box far outside.

### The wall, the harbour and the hall, for those who fight there (places/place-*.js, places/*-look.js)

- **Wall:** a round of 34 s: calm to 24, strokes of wind announce the gust, gust from 26.4 to 31.4. The line fades from its old end, 1.5 m/s, in a gust about eight times as fast, on bare ground hardly. A blast melts the snow (event `blast` or `wlMelt(x, z, r)`). Twelve watchtowers shoot marked volleys within 25 m until they are ringed: none in the first minute (`wlQUIET`), at most two marks of all towers at once, none without a way out (`wayOut`). A frozen stream (`wlIce(z)` is its x) runs from north to south, nobody sleeps on it. Old walls climb over the hills (`wlSpurs`), plum trees and lanterns stand in the snow (places/wall-winter.js). A ring of more than 55 m² near loose snow releases an avalanche.
- **Harbour:** a round of 64 s (`hb.t % 64`): the sea falls to 11, low to 31, calls three times to 38, rises to 50, high to 64. Great formations need the low time. In water the line does not hold; deeper than 5 m the player loses life. Sleepers in the sand lie below the water at high tide. The sea is one that somebody built: lengths of painted cloth over wooden rollers, sewn together, with a hem at the piers and wave crests cut out of boards (places/harbour-look.js, places/harbour-sea.js). `place.doors` changes: moored ships are doors. A ring round a ship sinks it, a ring round the great gate holds the sea back for 14 s.
- **Hall:** dark until the lamps burn. Step 1 after 21 s, then at the scenes `breath`; the third is the reveal. Pearls fall in marked places; for 7.5 s their light draws free soldiers of the plain kinds, who stand round it. `places.palace.open` (0 to 1) opens the mirrored ceiling to the night sky. The throne is at 0, -116. Giants knock over pillars and lamps (`trample`).
- `place.steer()` may return a direction [x, z] for the test player when the place knows a danger (the tide), else null.
- **The great moment of each place:** `place.moment()` starts it (the scene `moment` in night/nights.js), `place.great()` is true while it runs; no choice is offered then. Everything runs in the simulation too. `opt('calm')` leaves out the flight of the camera in wall and harbour.
  - Wall (places/wall-moment.js, about 199): the camera shows the mountains for 3.5 s, the whole north is marked, about 8 s later the snow comes down at 23 m/s and stops at the wall. Everybody north of it is gone (about 10,000, few of them leave jade). One gets out through a gate. Afterwards the mountains are bare rock (`wl.bare`).
  - Harbour (places/harbour-moment.js, about 304): the sea draws back to z = -55, a wave stands on the horizon. With `giantsoon { main }` its hour is set, it breaks where the giant rises; without a giant it breaks after 13 + 4.5 s. The sand between the piers is marked, piers and quay stay dry.
  - Hall (places/palace-show.js, about 197): 11.6 s, from the second time on 7.4 s, the game runs at an eighth of its speed. Times in `plTIMES`.
- **Beacons** (wall): on `horde` fire runs over `wlTops` from the tower next to the hero to where they come from; `v` is how bright one burns.
- **`lookout(keys, end, clock)`** (places/lookout.js) leads the camera through views `{ x, y, z, D, p, yaw }` and home again; `cam.wide = 200` lets the place draw what is far away. `crowdLook.eyes` turns the heads of all sleepers to a point, lifts them and lets their eyes glimmer; `crowdLook.gild` puts gold on their helmets. `tipTo(v)`, called in every step, lets the camera of the battle look flatter for as long as something great comes over the field (0.35 for snow and wave, never with `opt('calm')`).

### The second face of a won place (places/faces.js, places/face-*.js, places/face-*-look.js)

- A place that has been won can be played with other rules: `night.face` is '' or the id of the face, set on the map before `begin()`. While it is played, `faceOn` is its entry of `FACES`, otherwise null. The plain night knows nothing of it.
- To make one: `FACES.pit = { id, name, line, style }` (`line`: one sentence for the map; `style`: everything that replaces parts of `places.pit.style`, such as `glsl`, `ground`, `skies`, `each`) and `nights['pit-rain'] = { ...nights.pit, name, line, over, script, rule(dt) }`, which the director takes instead of the plain one. Its step belongs into `rule`. Rules: `places/face-<place>.js`, look: `places/face-<place>-look.js` (after `places/scenery-*.js`). `ready()` starts the programs that only the face needs, while the player still looks at the map.
- **The Pit in the rain** (`rainOn()`): `storm.wet(x, z)` water stands here, `storm.red(x, z)` the next lightning runs through here. A ring that touches water sends sparks through the whole sheet, 15 to 42 m by the embers on the brush (`sparks(cells, far, own)`); then the hollow is dry for some twenty seconds. More and more ground is under water. Lightning strikes what is tallest within 25 m; with three embers that is the hero, and he can carry it to where he wants it. A giant whose foot stands in water falls to his knee. The line is a sixth shorter. All numbers are in `RAIN`. Events: `bolt`, `waterrun`, `waterdone`, `giantbolt`.

- **The River in the fog** (`fogOn()`): `fog.clear(x, z)` 0 thick to 1 clear, `fog.lamps`. The hero sees some eleven metres, a little more with every ember. The fog lies in two sheets up to two metres: flags, giants, hills and the heads of the lamps stand out of it; red signs and the own line are drawn after it (`drawClear`, order −12) and are never hidden. A stone lamp at every bridge is lit by a blow, a dash or a ring and stays lit; water carriers near it and the great wave put it out. A giant that comes for the hero at a lit lamp is blinded: the lamp bursts, the giant kneels with an open heart. All lamps lit: 40 s without fog. Rings and blasts tear holes (`tearFog(x, z, r, life)`). Numbers in `FOG`. Event: `lamp { at: 'lit' | 'out' | 'bursts' | 'all', x, z, left }`.

- **The Festival** in the town (`festOn()`): `fest.rows`, rows of crackers beside the houses. A ring that touches one lights it (`lightRow(row, metres)`), a blast close to it too; the spark runs both ways with 15 m/s, jumps to rows that end near, breaks everybody within 1.9 m and burns the hero (red lane). A house with rockets (`h.rockets`) that catches fire shoots nine rockets at the thickest crowds, or all at a giant within 34 m, which falls to its knee. New rows after 38 s. Numbers in `FEST`. Events: `crackers { at: 'lit' | 'jumps' | 'done', x, z, rows, kills }`, `fireworks { at: 'soon' | 'up', x, z, h, g }`. A ring that lights a row is not an empty one: `b.wet` in the event `ring` counts who will break outside of it (the same for the water of the pit).

- **The Wall at sunrise** (`dawnOn()`): the night runs backwards, from blue dark to a golden morning. The snow melts (`thaw.melt` 0 to 1, `thaw.late` per cell), after a minute the ice of the stream breaks (`breakIce(z)`; a ring on it does it at once). From then on floods come down it (`floodDown({ from, to, w, own, ember, wait })`), red before. A ring that touches the stream sends one down from there, 24 to 60 m by the embers, which does nothing to the hero. A giant in the way of a flood falls to its knee. After the great flood the stream stays twice as wide. Events `ice`, `meltwater { at, own, z, to, w, kills }`.

- **The frozen Harbour** (`iceOn()`): no tides, the sea is a sheet of 547 plates of ice (`plateAt(x, z)`, the shader works out the same ones). A ring drops every plate that it touches, with embers also those up to 8.5 m round it; only the hero's own holds. A hole is open water for ten seconds (`frost.wet`): no line, slow, cold. The tide comes from below: `iceBursts(x, z, r)` in 3 to 6 red places, not on the piers; a giant that stands there breaks in. The great moment breaks all ice between the piers but for single floes. Events `icebreak`, `icetide { at, x, z, r }`.

- **The Hall in full colour** (`hueOn()`), what the ending leaves behind: all lamps burn, the sky is open, the floor is painted, who wakes fills with colour (`style.robes`; who sleeps is porcelain: `style.clay`, `style.asleep` above 1.5). The rivers of the floor flow: a ring that touches one runs along it both ways, 14 to 36 m by the embers (`silverNear`, `silverWay`, `silverSend`). Every 36 to 22 seconds the river near the hero rises, red before. The moon (`hue.moon`) wanders past the hero, free soldiers follow it and look up, a giant under it falls to its knee. In the great moment seven rivers rise at once, then the moon is full for 24 seconds. The river and land of the floor exist twice, in the shader and in places/face-palace.js: change both. Event `silver { at, own, x, z, kills, great }`.

### Things that move, weather (places/things.js, places/weather.js)

- `place.things = (shadow) => { thing(mesh, { x, y, z, yaw, tilt, roll, s }, dim) }`: draws meshes that stand elsewhere than they were made, in the flat colours of `style.mats`. `style.thing` is GLSL that may repaint them (`c`, `d`, `key`; `O`, `M`: point and normal as made). Leave out what is far from the camera.
- `weather.snow`, `.sign` (a gust is coming), `.wind`, `.rain`: 0 to 1, `.a` where the wind blows. Set them in `place.step`; they are 0 again at every start.
- `groundMap(unit)`: one point of four values for every square metre, for a ground snippet (`gm(p)`). `send(true)` only binds it.

## A giant (giants/bodies.js, one file for each giant in src/giants)

`wakeGiant(kind, x, z, size = 1)` calls about 3,000 real soldiers (more for a big one) together at `x, z`; they build a body out of themselves in 5 to 7 seconds. `giantrise` comes at the start of it. It returns the giant (or `null` when there is no room): `kind`, `name`, `hp`, `max`, `alive`, `x`, `z`, `r` (about how wide), `mode`. `giants` is the list of all that stand. Kinds: `Object.keys(giantKinds)`. The place asked for is only a wish: `openSpot` moves it to open ground in view of the hero, above him in the picture; a great one goes to the open middle. A kind with its own place has `at()` (the Emperor sits on the throne of the palace).
- `size` 0.7 to 1.5; the Walker is 20 m tall at 1. `g.h` is the height it will have.
- **While it builds itself (`mode` 'rise', then 'stand', 'open' or 'rear': `SAFE`) nothing can harm it.** For its first `HUSH` 4.5 seconds the weapons are silent, nothing touches the hero, formations wait and everybody else steps back and looks at it. The camera (`frameBody`, `giantTilt`) steps back and tilts so that the whole giant stands in the upper part of the picture and the hero in the lower one, and stays there about two seconds after it has fallen, so that one sees everybody tumble (`giantSee`). `g.top` and `g.topZ` say how high the head is and how far it hangs forward, if that differs from `g.h`.
- **The fight is the same for every kind** (giants/fight.js, the rules are in docs/FIGHT.md, section 4). It strikes in strings of two or three blows, each with its own time, never the same string twice running. Then it is out of breath (`mode` 'rest') and gets circles, `g.marks = [[x, z, r], …]`: a ring round one opens it (`ringedMark`: more than half of the circle inside, in the first night a third), and so does a dash right through the last blow of a string (`rightThrough`). A plate of armour takes the opening instead (`g.plates`, from `orders.kept`, only for the great one; `orders.stopped` gives him a longer `rest`). Open means: it goes down ('kneel'), the shields over the lamp spring away, and `g.heart` counts five seconds down. **Only the heart counts:** a blow of the brush 1, a heavy one 2, a ring round `g.core` 1.5, with three embers 3. `g.life` of `g.full` is what is left of this phase (`hp` / `max` shows it), `g.phase` of `g.phases`: two, three for the great one. After each phase it rises angrier ('rage'), throws everybody back and has new strings. Weapons only knock soldiers out who climb back.
- **It has an end for everybody:** every opening breaks something off for good (`scars`) and a full one costs at least 1.5; after 100 s (sooner for whoever has lost three times: `dir.mercy`) the strings are shorter and slower and the heart stands less. No string begins while a scene runs (`stage.on`).
- **The ring he asks for is fair.** While nobody is within 5 m of his circle his breath does not come back (`g.grace`, 5 s at most); whoever is more than half way round has 2.5 s more (`goldWaits`); a ring closed up to 0.8 s too late counts, up to 3 s too late he staggers and one reads "Too late" (`tooLate`). Soldiers step out of the circle and hurt nobody there (`clearCircle`). His circle has a second line and a small burning heart in the middle, so that nobody takes a shrine for it.
- **He hunts who only runs:** with every phase he is faster (`HASTE`), and one blow in three, later every second one, lands where the hero is running to (`CUNNING`).
- **The last blow is the hero's own.** With one blow missing the heart burns white (`burnWhite`, `g.white`) and waits as long as it takes. Weapons and time bring him that far, never further (`lastBit`). `partWith` begins the end: `g.ends` stops his own steps, after 0.45 s he breaks from the heart outwards (`giantbreaks`), then the ground answers (`giantfall`). A kind with `opens` ends in its own way (the Emperor's armour opens like two doors, the ending needs the floor between them).
- **`partedNow()`**: he burns white or breaks: no order, card, paper, block or weapon. **`inBlows()`**: he strikes, is out of breath or open: no card, no paper. Ask them before you put anything on the screen.
- **His stage** (`sweepStage`): what the fight does not need leaves `g.arena`: loose soldiers but two dozen, lying jade, a broken cart.
- **What it does wrong it pays for.** The Wheel rolls at whoever hides at a tower, behind it or up to 5 m beside it; its lane bends into the tower (`towerBy`), and runs aground there, and when it falls flat and hits nobody it is out of breath at once and asks for a ring (the bare hub for 2.8 s only after a dash right through the fall, in the last fight, and once ever with the small Wheel: `giants.hub` in the save). He staggers in the moment the ring closes (`shockGiant`).
- **Nobody may stand helpless before a heart.** A blow counts anywhere between the circle and the place that the heart covers in the picture (`strikeWay`). When the ring closes, his circle flares and draws itself together at once (`shockGiant`). If the hero is more than 11 m from an open heart, the gold arrow points to it. If the last blow is missing (`g.white`, times in `WHITEWAIT`): after 3 s the heart beats larger and "Strike the heart" stands at it with the key; after 8 s the arrow comes from 4 m on; after 20 s the army moves again (`heart` at 'waits') and the heart stays open.
- **A giant that falls before the end of the night** (`triumph`, giants/triumph.js): its soldiers lie still for 3 s, for 5 s nobody strikes, stabs or steals (`still()`), the look goes up for a moment, one shell opens in the colour of the place, and the brush writes "The Walker has fallen".
- **While he is out of breath or his heart is open** soldiers stab less than a third as often (`stabs`, night/danger.js).
- **Room for the ring** (`findRoom`): the golden circle and 3 m round it are free of walls, towers and water; if they are not, he drags himself to the nearest free spot first, and only then the circle lights (`g.sighed`). A kind with `fight.comes` also comes to the hero's side of a wall. While he is out of breath (`goldenNow()`) no pearl falls and no line catches fire.
- **The last fight** (giants/toys.js): the Emperor plays with all his toys, six parts in `TOYBOX`, each a giant of its own with one string of blows. `playthings` { on, n, at, g } and the event `toy` say where it stands; `g.act` { n, of, more } is on each of these giants, `g.toy` on all after the first. Whoever falls from part `HALFWAY` on begins again there (`toyAgain`, called by `hitHero`).
- **Never two at once** (but for the Twins): when `callGiant` finds one that still stands, `meltGiant` lets it fall apart, and the new one is built out of its soldiers. The old one sends no `giantfall`.
- **A new fight** is data in `giantKinds.name.fight = { strings, blows, heart, core, chest, scars, worn }`, see the top of giants/fight.js. A blow says where it lands (`aim`) and what happens then (`land`); the shared part does sign, time, following the hero, harm and throw (`heavy`). The kind only moves its limbs: a long lift, a moment of stillness, a fall of a sixth of a second. It has one `mode` for every blow and `rest`, `kneel` (calls `openHeart` when it is down), `up`, `rage`, `stagger` (a plate took it). A blow that needs time to arrive (Wheel, Wave, sweep, flick) has `under: () => false` and calls `blowMeets` itself.
- **A giant stays whole** (`GIANT_OPEN` in giants/giant-ink.js): nothing is cut out of him; the hero on his spot of paper, the red signs and the gold circles are painted over him. While the heart is open the rest of him is dark (`uLamp`).
- Nothing shakes: weight is `weigh(3)` when a blow lands near him, `weigh(4)` at the fall, `topple` for those who stand round it (`thump` does all three).
- **Event `trample` `{ x, z, r }`**: a giant's foot, fist or body came down there. Places let their scenery fall over then (pillars, lamps, the statue in the pit). Where pillars stay (harbour, wall) `offPillars` puts the foot beside them.
- Soldiers in a giant have `st` 2. `hurt()` passes them on to `giantHurt()`. A blast only reaches those within `hitR` metres above or below `hitY` (usually the ground: 0.8). Whoever makes a blast high up sets both before and puts them back after. `aimGiant(x, z, r)` returns a soldier in its skin as a target (his `py` is the height), or -1.
- A new giant: `giantKinds.name = { name, count, hold, bones(S), start(g), step(g, dt), pose(g, dt), caught(g, ring), ringed(g, what) }`. `bones` describes the skeleton and its skin (see the comment above `layBody`; `part` gives limbs a line between them), `pose` puts every bone in its place with `setBone(g, bone, from, to, front)`. `caught` is asked when a ring closes and returns what of the giant is inside (or nothing), `ringed` gets that when the ring has burnt round; `caughtResting` and `ringedResting` do for most. Everything else is done by the machinery. For bones there are also `tone` (0 dark, 0.5, 1 light, −1 face: light even in shade, or a function), `front` (skin only on the side that looks forward, in radians), `dense`, `eyes`; for a kind `shell` (hollow armour instead of a full body), `loom` (how far it leans away from the eye, so that a tall one is not all hat), `far` (how far the camera may go). `burstBody` lets everybody go at once, `hurl` throws a limb's soldiers at marked places.
- **Colours of a body: `dye` of a bone**, one of `DYE` (PAPER, GOLD, BLACK, RED, SKIN, JADE, BLUE) or `f(t, sin, cos)`; soldiers with such robes take these places, and go back to grey when they fall out. Red stays dark: the bright red is the hero's. `tone` still says how much ink.
- **No giant may be a post from any side.** The camera turns by 19 degrees at most while he stands there, so a giant turns to it: the Walker's chest and flags, the Lion's hind part, the leaning Wheel, the Wave that comes from above in the picture (`g.show`, `g.out`). Judge a new one as a black shape, small, from eight sides.
- **The camera keeps a giant whole:** `frameBody` goes back and moves until the head is below the scroll, the feet are in the picture and the hero is above the lower edge; if that is too much, the head wins. Where the body ends is measured from its soldiers in every pose (`peakOf`). `g.top` and `g.topZ` (height and how far in front) are only the guess while it builds itself.
- **Waking is spread out:** `giantsoon` with `kind` and `size` lets the places be laid out meanwhile (`planGiant`, a hundred per step); the soldiers are picked in portions after `giantrise` (`gather`). Without `giantsoon` it works too, with one step of about 30 ms.
- **Drawing** (giants/giant-ink.js): soldiers of a body send `bodyInk(i)` as `iC.w` (2 + 4 × (limb + 8 × dye) + ink; they hold on with raised arms and without spear). The figure shader calls `giantPart` and `giantInk`: one outline key for the whole body (above 4; keep every other key below 2.3), a warm lit side and a dark one. The last pass calls `giantLine`: one bold line round the body, gold at night, ink by day. `giantSun` lowers the moon while one stands, for a long shadow.

## Foes, formations, nights (src/night, src/soldiers)

- **Kinds** (soldiers/kinds.js): `KIND[ty]` = `{ id, name, rad, sp, life, size, jade, arm, armIn, ring }`: 0 spearman, 1 lantern, 2 guard, 3 shield, 4 archer, 5 sweeper, 6 water, 7 drummer, 8 rider, 9 jar, 10 standard. `setKind(i, ty)` turns a soldier into one. `arm` / `armIn` is how much of a weapon's blow gets through alone / in his block, `ring` the same for a ring (`byRing` is true while a ring breaks things). `act[i]` 0 to 1 is his pose, `daze[i]` seconds that he stands helpless, `kindN[ty]` how many are awake.
- **Formations** (soldiers/drills.js): `muster(kind, soldiers, rows(8, 6))` makes one: `march tortoise wedge noose jaws mill spiral stream archers gate stand`. `drills` lists them (`x z a r n`), `fm[i]` is the number of a soldier's formation, `dissolve(drill, seconds)` ends it, its soldiers then stand dazed so long.
- **The host** (soldiers/host.js) is the mass of the army: blocks of up to 196 (`drills` with `kind: 'host'`) that stand round the hero on a board of fields of 12.2 m, with lanes of four metres between them. One ring of about 46 m round a block is the basic move. In a slow beat they come a field nearer (`tramp`); one after the other fills its flag, stamps and runs straight across (next point); two to four times a night a whole side gets up and runs (`horde`, `hordewake`). `dir.mass` is how many should be awake in the picture (300 at 0:20, 800 at 1:00, 2,500 at 3:00, 4,000 at the last giant), `dir.awake` how many are. `raise(n)`, `theWall({ n })`, `stepBack(seconds, metres)`. Weapons do only two thirds of their harm to soldiers in a block.
- **Flags** (night/flags.js, the rules are in docs/READING.md): every block of the host has a bearer in its middle (`f.bearer`, a soldier). `f.phase` is `wake gather march flag stamp run kneel wall`, `f.flag` 0 to 1 how full, `f.fill` the seconds it takes (6 to 9, 0 = it does not fill), `f.point` where it points. Full: one second of stamping with spears down and a red lane on the ground, which is full when the front rank reaches the hero; then they run past. A block without 12 m to run gets no flag. Archers, wedges and jaws carry the same flag; noose, mill and spiral begin with a full one that empties until they end (`f.phase === 'last'`). The time from one full flag to the next is `flags` of a night (6 s at the start, 2.4 s at the end). Whoever waits kneels and hurts nobody; if the hero stands in the middle of them for more than 1.6 s they get up (`phase === 'up'`). In the harbour `place.flooded(x, z, r)` keeps the blocks out of the sea. In a breath and during `hush` the flags are lowered. A block that a ring breaks leaves 32 jade more.
- **Who strikes, fills** (soldiers/kinds.js): lantern bearers (1.2 s), water carriers (1 s), riders (0.9 s pawing, then 1.15 s with the lane) and jar carriers (0.95 s) raise `act[i]` steadily from 0 to 1 and do nothing before it is 1. A gate shows the lane out of its gap as soon as it opens.
- **Red or ink:** everything that hurts is an `omen()` without `soft` and hits when it is full; `soft` lanes are ink arrows for blocks that come a field nearer (at most three at a time). The lanes of the great wall have `flood: true`.
- **Hints** (night/meet.js): what was in the picture once is noted for the page "How to play" (`foes.met`), without a word. The event `meet` asks for a few words, only when the same thing has gone wrong again and again (`stuck` in pages/stuck.js: `NEED` says how often), at most three times in a life for each, and only while it is in the picture and `meeting.freeFor(id)` is true.
- **Who goes for the hero:** only so many loose soldiers at a time (`flow` of the night, 20 to 140). Leftovers of a broken block run to the nearest flag, or gather round a new one. `bite()` is what one soldier who touches the hero takes per second. While the blocks step back (a breath) the hero heals 3 a second.
- **Moments for a choice:** `goodTime()` (night/director.js) is false while a side of the field gets up and runs, while a giant is announced or stands up, while more than three hold the hero, and while a danger is marked where the hero stands.
- **Danger** (night/danger.js, the rules are in docs/FIGHT.md): `heavy(d, x, z, metres, by)` is every heavy blow: it comes from (x, z), throws the hero, asks the hat and "right through" itself. `HEAVY` holds the numbers. `blowSoon({ x, z, a, len, hw, dur, by, f })` is the red sign before it (at least 0.6 s) and sends `blow` once. `struckBy(what, 'charge')` says who struck; `through { by }` gives `by.what` back, and that one stumbles.
- **Waves of danger**: `dir.surge = { up, t, sec }`: 25 to 35 s that press harder and harder (`dir.push` 0 to 1), then 8 to 10 s of breath. `dir.press` 0 to 1 rises while nothing touches the hero: flags fill faster, two blocks charge from two sides, archers aim ahead. `dir.grip` 0 to 3 m: they come closer because he let a flag fill or did not strike or ring for 12 s; rings drive them back.
- **Orders of the Emperor** (night/orders.js): `orders.now` = `{ id, x, z, r, t, sec, done, name, line }` or null, `orders.kept` and `orders.stopped` count. `giveOrder('wake' | 'colours' | 'circle' | the place's own)`. A place offers `places.<id>.orders = { drum, cart, <own> }`, each `{ sec, can(), start(o), tick(o, dt), end(o, stopped), name, line }`; `ANYPLACE` is what stands in for a place without its own. A lost drum brings a whole side at him from there (`fromThere`), a lost cart takes the colour out of the place. Guards keep themselves between the hero and the thing and lunge one after the other; from the middle of the night on something else comes at the same time.
- **Captains** (night/captain.js): `dir.captain` = `{ i, name, x, z, open, cuts, hat, duel }` or null, from the second minute, one at a time, never less than 40 s before a giant; when one rises he steps back among his men. `CUTS` are his three blows. When the two meet, `duel { x, z, t }` is a circle of 7.5 m (`DUEL`) that nobody else enters, and for 22 s no flag fills. `f.lock`: a block with locked shields, a ring only breaks its two outer ranks, with three embers all of it. `panic(x, z, r)`, `scared[i]`. `shieldsAt(x, z, r)`, `charging(i)` for whoever runs into soldiers.
- **A giant's stage**: while `g.arena` is set the blocks stand round it with locked shields and push the hero back in; nobody charges through it before `g.phase` 2 (`arenaNow()`); round a small giant that lasts longer than 50 s the fight goes on as usual. Every nine seconds a block (`f.fed`) marches onto the stage and kneels there, to be reaped; two at most.
- **Signs on the ground** (night/omens.js): `omen({ x, z, r, dur, f })` is the red hatched place that fills from the edge to the middle, `f` runs when it is full; with `a, len, hw` instead of `r` it is a lane. With `soft: true` a lane is drawn with arrows in ink: a block will run here. **Use it for every danger to the hero.** `ringSign(x, z, r)`, called in `lights`, is the running dashed circle that always means "draw round this". `puddle(x, z, r, seconds)` is ground where the line does not hold. With `flood: true` lanes side by side are one marked field, paler and without lines between them; `floodEdge(marks, front)` (places/lookout.js) lets it give way before the flood.
- **Nights** (night/nights.js): `nights.pit = { name, giant, line, over, flow, script, escort, round, tough, rule?(dt), open?() }`; `line` is the sentence at its start, `over` the one at its end. A script line is `[second, scene, options]`, scenes are in night/scenes.js (`scene('riders', { n: 2 })`). `dir` is the director: `dir.clock` seconds of the script (slower when the player is in trouble, faster when he is bored), `dir.heat` 0 to 1, `dir.might` how strong the player is, `dir.main` the last giant is up. `untilLast()` seconds until it comes. The night is won when `dir.boss` falls. A place can name `doors: [[x, z], …]` where new soldiers come in, otherwise they climb over the edge.
  Instead of a scene's name a line can hold a function: `[236, breakDam, {}]`. `has` lists the kinds of soldiers of a night, at most two new ones each: pit sweepers; river archers and water carriers; town riders and jars; wall shields and guards; harbour drummers and lanterns; palace all. Endless and tonight's night use only the kinds of nights that are open. Giants: the last one has size 1.4, others 0.8 to 1, or `size` in the options. A giant with a seat of its own (`at`, the Emperor) is woken only when the hero stands within 40 m of it; until then cranes show the way and walls drive him there (`dir.lead`). Pressure per night: `flow` (how many loose ones), `tough` (their life), `bite` (what a touch and a blow cost, 0.9 in the pit, 1.24 in the hall).
- **Endless and tonight**: `night.kind` `'endless'` or `'today'`; `Object.assign(night, todaysNight())` sets tonight's. In the endless night `travel(id)` changes the place in the middle of a round: `travel`, `place`, then `travelled`; `reset` does not come.
- **Vows** (night/vows.js; the player reads "challenges"): `VOWS[name] = { name, line, worth, … }`; `vowWorth()` = 1 plus the worth of those kept tonight.
- **Side goals** (night/goals.js): `newGoal('bell' | 'lion' | 'kite' | 'jar' | 'shrine', x?, z?)`, list `goals`. With `stay` seconds on it one goes away again. With less than 40 percent health a shrine comes by itself (`stepNeed` in night/danger.js): green smoke, in a lane beside a standing block, 26 s, every 75 s at most.
- **A full flag always comes**: only blocks near the hero raise one, they follow him while it fills, and if he leaves, a nearer one goes on with it. They run at 8.6 m/s, and even ten of them that are left run through. Broken before that, their red road goes out (`roadout`). A whole side that was announced comes too: broken blocks are replaced from farther behind (`hordebroken` only if nobody is left).
- **Inside a block** he gets a red circle after 0.4 s and is thrown out (`spears`); while he strikes, the spears in his back count instead (weapons/mistakes.js). Walking into locked shields only stops him: a clang, one step back, no harm (`clank`).
- **Every night begins like the first one**: until 45 s a heavy blow costs six tenths, the full price from 110 s on (`harder()`, `PRICE`); tougher soldiers and dearer touches (`tough`, `bite`) come in over the first 90 s (`wakes()`); until 60 s one block charges at a time. The script gives the first minute to the one new thing of the night.
- **Never unfair**: `wayOut(o)` (night/omens.js) is false when the hero would have no free place left if `o` were marked as well: ask it before every new danger. No blow takes more than 38 percent of his health (`ONE_BLOW`; up to 44 from whoever is pressed hard, `dir.keen`), and after a heavy blow the next one hits only 2.3 s later (1.9 s at `dir.keen` 1). An omen with `until()` stays full and red until that is true. Small blows (`LIGHT` in weapons/hat.js: spears, shields, guards) leave the hat on and burn only 40 percent of the line, from its old end.
- **They learn the spot** (`HAUNT` in night/danger.js, event `learned` { x, z, n }): the third ring in a row with its middle within 7.5 m and 24 s, and every further one there, brings arrows on it; a red circle as wide as the ring shows it 2.2 s before. Not in the first minute, not round a giant, a captain or an order. A test player who does nothing but run one circle falls in the Pit after about 80 s, without this rule after 100 to 150 s; normal test players meet it about once in four minutes and are not hit.
- **Beside a giant** the crowd stabs less than half as much, and not at all while his circle is golden or his heart open (`besideGiant()` in night/director.js). A blow aims at an open heart before any soldier. A great giant: three phases of 7, at most two plates, a second more of rest; the Wheel falls towards the hero.
- **How long a giant is out of breath** follows his golden circle: one runs about 8 m a second, so a circle of 6 m needs some 6 seconds with the way there (Lion and Hand: 3.4 or 3.2 + 1.2 × size). With that the great ones stand 100 to 170 s for the test players (`round` with `callGiant({ main: true })` at 40 s).
- **Before a whole side runs** (`theWall`, soldiers/host.js) it stamps on the spot: dust along its front rank. A cart starts 23 to 34 m away and needs 25 s. The third stab within 3 s shows a pale way to where they are fewest (`hero.gapWay`), with a heartbeat, and once in a night it says once in a night "They are all round you".
- **The silent pressing**: `dir.keen` (`KEEN`, night/danger.js), 0 to 1, is how well he plays in this night. It climbs in 20 s while he has more than half of his health and has lost under 24 in the last 12 s, and loses a part with every heavy blow and with the hat. It is 0 in the first 40 s (70 s in the Pit until it is won once) and while the army holds its breath, and counts less while `dir.mercy` is on. At 1: a blow and a touch cost 60 percent more, flags come 60 percent closer together and from three sides, 40 percent more hunters, orders, captains and arrows 35 percent sooner, the board 40 percent quicker; a giant's string gets its first blow once more (from 0.35 on), his strings are 8 percent faster and his breath up to 0.8 s shorter, never below its basic length; not in the last fight in six parts. Nobody tells him.
- **The army answers** (`stepAnswer`, `ANSWER`, event `answer` { what }): whoever plays well (`dir.keen` from 0.3 on) meets every 7 to 17 s something else than blocks: an arrowhead, two of them, two lines that clap together, a column round him; archers and riders where the night has them. On the stage of the last giant only arrowheads, and he waits for them. An arrowhead that runs him over costs 28 (`HEAVY.wedge`), the two lines as well (`HEAVY.jaws`); a dash right through makes them fall apart.
- **Health is worth something:** a ring gives a little back only below half health, a choice gives none, a shrine 36 percent (up to 46 with `dir.mercy`), Strong heart 0.12 a second for each step.
- **The Emperor sits and never comes** (`stepSeat`, night/scenes.js): whoever is more than 60 m away while he waits there gets the gold arrow to the throne after 5 s and the words after 10 s, again every 22 s.
- **What is dear looks dear:** the lanes of a whole side that runs (`omen` with `wall`) are as red as a giant's lane; other `flood` lanes stay pale. Two charges never hit him within 4 s (`dir.chargedAt`). The hat flies off only at a blow of 12 or more (`HAT.least`, counted before the hat halves it); a spark costs its half and leaves it on. Such a small blow (`isSpark`, weapons/weight.js) costs health and nothing else: he keeps his feet and his line, and it protects him from no other blow (its own gap: `dir.sparkAt`); only a block that runs still takes him along. After a choice he is safe for 0.6 s of the game, at half speed more than a second for the player.
- **The silent easing**: `foes.lost.<night>` counts losses in a row. `dir.ease` makes soldiers 3 percent softer with each; `dir.mercy` (0 after the first loss, a third after the second, 1 from the fourth on) makes wounds smaller, breaths longer, flags fewer, orders come alone, giants stay out of breath longer and their hearts give way sooner. A win sets it back to 0. The player is never told. In tools/bots.mjs: `round({ lost: 4 })`.
- **The crowd stabs** (`stabs` in night/danger.js): what it takes comes in single stabs of 5 from a man one sees and hears, at most every 0.8 s (0.45 s in the thick of them), never as a silent drain. A giant's touch costs nothing while his blow is on its way or within 1.2 s of a heavy blow: one mistake, one price.
- **After a great ring** (150 and more) the blocks close the gap in quick beats for 7 s (`dir.hurry`), so that the ground is never empty for long.
- **The Pit until it is won once** (`rookie()`, `mayCome(id)`, `NEW` in night/meet.js). *Nobody falls before the first giant rises:* two heavy blows within 25 s are enough, the third waits (`tired()`: flags sink, a side does not run), and with little health a touch takes less (`gentle(d)`, a little of it until 2:30, and in every other night without vows until 1:15). *One new thing after the other:* no order, captain or thief before three rings are closed and one block (or more than 90) is broken at once, none within 12 s of another new thing nor within 12 s before the script brings one; lessons keep 12 s apart too, except flag, heart and shrine. *Never together:* an order, a captain and a waiting choice; beside the small giant there are only soldiers (`laterOn`). *Healing:* the first time his health is under 45 percent a shrine comes near, stays 45 s, and the gold arrow points at it (`shrineLead()`). The first block is 110 strong and the way round it is free. From 0:42 the next charge that hits costs more, once (scene `firstBlow`). The statue's order never comes in the very first night, nor under half health.
- **How hard it is** (the test players of tools/bots.mjs): in the Pit `newcomer` falls first at about three minutes and wins from the fourth try on, `person` loses the first tries near the end of the last giant and wins from the third on, `good` wins three first tries of eight; in the other nights, with some steps from the workshop, `good` wins three of five first tries, nearly always with almost no health left. People play worse than `newcomer`.
- **What is not red is safe** (`INSIDE` = 0.3, `inRed(o)`, night/omens.js): every blow with a painted sign hits only whoever stands 0.3 m inside its edge: charges, sides that run, riders, arrows, jars, guards, captains, the lanes and circles of giants (`underBlow`), towers, avalanches, pillars, pearls. A block that runs without red (it makes room, or was pushed off its lane) pushes and no more.
- **A giant and a side that runs never strike together** (night/danger.js): while one swings, from his sign to 0.8 s after it landed (`swinging()`), a full flag holds at 95 percent and no storm begins; and he does not begin a string while a block runs at the hero or a side stamps (`armyFirst(g)`, 9 s at the most). In the last fight two charges are 2.5 s apart.
- **A captain's cuts** are announced for 0.8, 0.76 and 1.15 s; when one has hit he waits 1.1 s longer, until the hero is up again.
- **At a giant's end** `still()` is true, until 4 s after his fall: no order, no flag, no new block, no captain, no choice.
- `node tools/bots.mjs all pit 3` lets a beginner, a good player and a ring drawer play and prints how it went. `--long` adds every ring, `--every=30` a line of numbers every 30 s, `--kind=endless|today`, `--vows=short,rain`, `--sec=300`, `"--code=hero.max=hero.hp=9999"` runs code first (this one: the player cannot die). The bots draw clumsily after the second minute and seldom bring a giant down: read their numbers as a comparison between two versions, not as what a person will do. `newcomer` plays for the very first time: everything 0.6 s late, he runs from the thickest crowd, a ring every 8 to 10 s, and he does not know the red signs in the first minute. `person` is somebody who has played a little: the hands act 0.35 s late, half of the dangers are not noticed, every fourth ring does not close, choices are made at random; `--as=delay:0.25,blind:0.3,slip:0.15` makes the same person better, `--shop=3,3,2` gives steps of the workshop (ring, weapon, me).

| event | when | data |
|---|---|---|
| `scene` | the director calls a scene | its name |
| `drill` / `dissolve` | a formation stands / breaks up | the formation |
| `newkind` | a kind of soldier comes for the first time tonight | `{ ty, id }` |
| `omen` | a danger is marked | the mark |
| `horde` / `hordewake` | a whole side of the field will run in `wait` seconds / runs | `{ x, z, n, wait, side }` |
| `giantsoon` | a giant will be called in `wait` seconds | `{ wait, main, kind, size }` |
| `tramp` | blocks march a field nearer in one beat | `{ n }` |
| `flagup` / `flagfull` / `sally` | a flag begins to fill / is full, they stamp / they run | the block |
| `hordebroken` | everybody of an announced side was broken before they could run | like `horde` |
| `roadout` | the red road of a block goes out, because it was broken in time | `{ x, z, a, len }` |
| `flagfall` | a block is broken up, its flag drops, and burns if a ring did it | `{ x, z, ring, point }` |
| `meet` | the same thing has gone wrong again and again: a few words are wanted | `{ id, x, z, r }` |
| `swept` | a sweeper has wiped a gap | `{ x, z }` |
| `clap` | two lines have clapped together | the formation |
| `order` | the Emperor gives an order / it is over | the order: `at` 'given', 'stopped' or 'done' |
| `captain` | a captain: `at` 'comes', 'duel' (the circle opens), 'open', 'falls' or 'leaves' | `{ at, x, z, name, c }` |
| `stab` | one spear of the crowd has stabbed him, 5 to 9 health, at most one in 0.6 s; 0.4 s before it the ring at his feet is red on that side (`hero.spear`), and whoever gets out of there is not hit; `n` counts them in a row | `{ x, z, n }` |
| `clank` | he walked into locked shields and they stopped him | `{ x, z, a }` |
| `panic` | soldiers drop everything and run for 5 s | `{ x, z, n, sec }` |
| `blow` | a heavy blow will land in `wait` seconds | `{ wait, x, z, by }` |
| `heavy` | it has hit the hero | `{ x, z, d, by }` |
| `surge` | a wave of danger begins (`up`) or a breath | `{ up, sec }` |
| `beaten` | thrown three times within 6 s | `{ n, by }` |
| `goalnew` / `goaldone` | a side goal appears / was ringed | the goal `{ kind, x, z }` |
| `act` | the endless night begins its next act | number |
| `travel` / `travelled` | the place changes within a round | `{ from, to }` / id |

## The line and the ring (weapons/ring.js)

`line.pts` is the gunpowder, oldest first, `[x, z, joined?, metres]`. `line.max` is its longest length in metres (64 at the start), `line.hang` = it hangs in the air.
`cutLine(x, z, r)` wipes a gap into it, `lineNear(x, z, r)` finds the nearest point. `inRing(poly, x, z)` tells if something is inside.
`makeRing(poly, extra)` makes any closed shape a burning ring (`extra`: `mul` damage, `dur` fuse in seconds, `soft` = a second ring made by an upgrade: no slow motion, no record, no words). Listeners of `ring` may still change `mul` and `dur`.
**Soldiers are afraid of the powder:** they cross the line at a fifth of their speed (`fence`, one entry per cell). So the line holds a crowd in, and shields the hero.

## The three verbs (weapons/strike.js, weapons/hat.js, weapons/mistakes.js)

The rules are in [FIGHT.md](FIGHT.md), sections 1, 2 and 2b.

- **Strike:** `strike()` → true if a blow began. `BLOW` holds the three blows (seconds, reach, angle, strength). He steps towards whom he strikes. `struck.push(f)` for things that can be struck: `f(s)` returns true if it took the blow, `s.inside(x, z, r)` tells whether the brush reaches a place; `f.at = (hero, reach, look) => look(dx, dz, d)` makes the blow aim at it.
- **Embers** (on the page they are called sparks, everywhere): `kindle(n)` lights so many (or puts them out with a minus). A drawn ring with 20 (`FAULT.spend`) or more inside spends them: `b.ember`, 1/6 wider for each; with three `byRing` is 4 and no armour holds. A smaller loop on the way leaves them; a line of more than 30 m round fewer than ten puts them out. Every drawn ring gives the dash back.
- **The row climbs:** the first blow pushes the ranks in front half a step back, the second a whole one, at the third he steps into the hole.
- **Frozen** (`frost`, weapons/ringcraft.js): `fl[i] = 3` is clear blue ice in soldiers/figure-paint.js. `icy(i)` asks for it; running, striking and dashing shatter it.
- **Whom a blow breaks** flies off (`flyers`), throws over whoever is in his way and bursts where he lands. The front rank is the player's; with soldiers behind him he gets their spears (`watchBack`).
- **The brushes** (weapons/brushes.js): `hero.brush` is the one he carries, `BRUSHES[id] = { name, price, text, blows, size, third(b) }`, `blowsNow()` its blows; a blow with `lane` goes straight ahead instead of round. `shop.brushes` = `{ list, own(id), hand, take(id) }`; `night.brush` puts another one into his hand for a test. `uShaft` (soldiers/figure-paint.js) makes the brush in his hand longer or thicker. Events: `rowpulled`, `halfring`, `brand`, `lineset`, `lineblast`, `lineblown`, `newbrush`, see the top of the file.
- **Great leap** (`leap` in weapons/strike.js, thing `feet`): the first blow out of a run, event `leap { x, z, a, far }`, at most every 3 s.
- **Dominoes:** the third blow makes the ranks behind fall one after the other, up to 13 m, until a gap stops them (`DOMINO`); the lane is open for a second.
- **Weapons answer the hands** (`letLoose` in weapons/weapons.js): `fire` runs only then, not more often than `wait()`; `come(x, z)` calls those that are always there; `keen()` is their strength, 0.5 to 1.2 by `zeal`, and 0 when zeal is used up. A ring or a dash right through a blow gives full zeal (4 s), a heavy blow a little more than half (2.2 s), and after a blow rockets, gong, lightning and wheel rest 1.4 times as long: who mixes gets more out of them than who only strikes.
- **Right through:** whoever hits hard calls `shoveHero(…)` (weapons/weight.js) also while he dashes; it asks `rightThrough(by)` and `hatTakes(d, x, z)`.
- **Mistakes:** numbers in `FAULT`. `wallMan(i)`: does he belong to a block that stands like a wall? `line.dry` > 0: the brush draws no line. `lightLine(x, z)`: fire falls on the line.

## Upgrades, weapons, makers (src/weapons)

The rules of choosing are above ("Upgrades: a plan, not a lottery"): always the same three questions (ring, weapon, me), two places for each, three steps, nothing left to chance once the places are full.

- **The table** `UP[key] = { name, kind: 'ring' | 'weapon' | 'me', pig, n: [three numbers], steps: [three sentences] }` (weapons/upgrades.js). `lv[key]` and `stepOf(key)` are the step, 0 to 3. `nOf(key)` is its number now, `L(key)` the strength that belongs to the step (1, 3, 5). `COMBO` holds the pairs as `[ring, weapon, name, text]`; `has('Grand salute')` tells if one is there.
- **A choice:** `mayChoose()` (jade, at least `GAP` = 20 s since the last one, a calm moment by `goodTime()`; it waits, with the gift at the fuse glowing, while a giant's blow is announced, while his gold circle or heart is open and 1.5 s longer, in a captain's duel, on red ground, while an order runs and somebody is within 7 m, and always while the line has gone more than half round something (`halfRound()`); never by itself for 2.5 s after a giant has risen or fallen, a heart or drum is broken or a ring has broken 150 (`mustSee`); what a long fight has held up comes after it, 20 s apart), `offer()` → `[ring, weapon, me]`, each a key or null, `cardOf(key)` for a card, `takeUp(key)`. A card stays where it is until it is taken or was passed over twice, then it stays away for the next three choices (`AWAY`); what completes a pair is never taken away. `passAll()` asks for other cards. `toNext()` runs from 0 to 1. The price melts when a choice is long in coming.
- **E opens the choice that waits** (`KEYS.choose`, LB on the gamepad, a press on the bubble `#ask`): `askChoice()` works at any moment in which `waits()` is true, also during an order, beside a giant and in the thick of it. Only the very first choice of a life still waits for his first strike (`learning()`). `openChoice()` is the one place that stops time and shows the cards.
- **Known and unknown:** `FIRST` are the eleven of the first nights; the others are in `shut` until a badge (`up.<key>` in pages/book.js) opens them, for the next night. `bringable()` and `night.bring = { ring, weapon }`: what comes along from the second night on.
- **Right after a choice** (weapons/debut.js): for two seconds `solo = { key, t }` holds back every other weapon, `slowly(sec, pace)` slows the game, `SHOWS[key]` shows the new thing beside the hero. A pair does the same (`PREMIERE`).
- **Who broke how many:** while something works, `cause` holds its key, and shots, fuses, toys, rings and `later()` carry it on. Anything new that hurts soldiers in the name of a thing runs in `by(key, f)`. `brokenBy()` → `[[key, soldiers], …]`, `causeName(key)`. `acts(key)` makes its picture flash (event `acts`).
- **What a ring is worth** (weapons/ringworth.js): a round shape and several rings in a row without being hit make the blast wider, whole blocks inside give jade and, with three embers, the blast runs on once. The ring knows it: `b.whole`, `b.round`, `b.row`, `b.words`. From 400 broken on it is a feast: event `feast` `{ n, b }`.
- **The workshop** (weapons/shop.js, rules above): `shop.dust, of, steps, price, buy, giveBack, earned, door()`, explained at the top of the file. `shop.adds('line' | 'wide' | 'hit' | 'first' | 'health' | 'dash')` is what everything bought adds up to. A new effect: one more key in `SHELF` and one `shop.adds()` where it counts. A drawn ring stays the parent of everything that comes out of it: `ringNow`, `ofRing(b, f)`, and `from` on every soft ring.
- **Films:** `HOW[key]` in weapons/cards.js, `HOW['Grand salute']` in weapons/pairfilms.js; `drawCard(ctx, key or pair, t, w, h)` shows the next step.
- **Hitting:** `explode(x, z, r, dmg, force, pig, gen, y)`, `zone` (a disc), `cut` (a stroke), `fuse` (explodes later), `stun(i, s)`, `hurt(i, dmg, kx, kz, up)`. Multiply damage by `hot`: 40 `hot` breaks a plain soldier with one hit, all night long. Colours are pigment names. `bang` collects blasts, `bloom` paints them; nobody else paints a blast. `gen` 2 and up = small blasts, which set off nothing else.
- **Toys** (wheels, fountains, lanterns, kite, tiger): `toy(kind, x, z, {…})` puts one down, `TOY[kind]` moves it (weapons/weapons.js), weapons/toys.js draws it.
- **Makers** (weapons/makers.js): `makers[id]` starts from `PLAIN` and changes what it needs. Their figures are in weapons/makers-look.js.
- A ring takes its colour from `b.pig`.

### The balance everything is measured by

**The ring breaks the army, the weapons only keep the hero alive.** Over a night 60 to 75% of all broken soldiers fall in rings (`node tools/bot.mjs <seed> <seconds>` prints this). A first ring of 200 m² breaks about 250; late rings with a longer line break 1,000 to 3,000. Weapons must not empty the ground round the hero, or there is nothing left to draw round. Jade comes mostly from rings.
Things that react to being ringed listen to `ring` and test their own place with `inRing`.
