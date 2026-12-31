# The fight: danger, weight, and more than one thing to do

The rules of the fight. How the code does it is in [DESIGN.md](DESIGN.md).

A ring alone would be a dull fight: one would run in circles all night. So there are three verbs that need each other, blows that throw the hero and tear his line, enemies who do not wait, and things worth running to. A hit does more than take a number away: one sees it, hears it and loses something.

**The test:** somebody who watches over the player's shoulder says "watch out!", "behind you!" and "get it!" at least once a minute.

## 1. Three verbs that feed each other

| Verb | Key | What it does | What it gives |
|---|---|---|---|
| **Strike** | J or F, left mouse button while running with the keys, short click with the mouse alone, X on the gamepad, a second finger on touch | a blow with the great brush, 3.2 m, 110 degrees, aims by itself at the nearest in front; three in a row, the third is heavy (4.4 m) and throws them off their feet. While striking one is slow (45 %). It breaks only the nearest 5, 5 and 12 (`BREAKS`, a little more with *Great brush* and the workshop) and pushes the others; after the third he cannot strike for 0.4 s: the brush makes room and lights embers, rings break the army | every blow that breaks somebody lights an **ember** on the brush, three at most |
| **Ring** | run | closes the line, and everything inside breaks that is not guarded; three embers make it **1.5 times as wide and everything inside breaks**, also shields | gives the dash back at once |
| **Dash** | Space | through a blow in its last 0.25 s = **"Right through"**: time slows for 0.5 s, whoever struck stumbles and is open | all three embers at once |

So the round is: strike or dash to get embers, ring to spend them. Rings without embers still work on loose soldiers and unguarded blocks, but shields, captains and giants need more.

In the code (weapons/strike.js): `strike()`; `hero.ember` 0 to 3; events `strike {x, z, a, n, heavy, hits}`, `ember {n}`, `through {by}`; for things that can be struck: `struck.push((s) => …)` returns true if it took the blow.

## 2. Danger

- **A heavy blow throws the hero** (`shoveHero(x, z, metres, seconds, by, damage)`, weapons/weight.js): charge 30 health and 6 m, an arrowhead or two lines that clap together 28, giant 40 and 9 m, arrow or jar 20 and 2 m. The line is torn, he lies for 0.35 s. A touch of the crowd costs little, but the crowd **holds him**: 55 % speed among them, a dash ploughs through. **The body of a giant costs nothing when it touches him**: it pushes him aside; only a blow that was shown in red takes health. Whoever stands in a giant that comes to rest gets out on every side (under the Wave the current of the sea is still).
- **The hat.** The first heavy blow costs a third less, because it knocks his master's hat off. It flies 7 to 10 m. Without the hat: heavy blows cost one and a half times as much, the picture loses warmth at its edges, the music is muffled. After 6 s a soldier picks it up and runs to the captain with it. It never stays lying inside a block: it rolls out to the nearest free ground. Run over the hat (from 2.3 m) or break the thief: hat back, 10 health, a small blast. It comes back by itself after 35 s, never lost for good.
- **Pressure** (`dir.press` 0 to 1, night/danger.js) rises from the eighth to the fortieth second without a scratch: the flags fill faster, two charges come from two sides 0.8 s apart, archers aim ahead. Below 25 health: a breath. In every peak the health of a good player falls below half; the breaths are 5 s long, and in a breath only the drums rest: whoever hunts him goes on.
- The aim: an average player wins a new night at the third to sixth try, sees the last giant at the second, and dies because of something they saw too late, never because of something they could not see.

## 2b. A mistake costs something

Every verb can be done badly, and one feels it at once: it is seen and heard. Words come only when the same thing has gone wrong again and again (READING.md).

| Mistake | What it costs |
|---|---|
| Dash into a standing block or locked shields | one bounces off: thrown back 4 m, 12 health, the dash is gone. A dash goes only through loose soldiers and through *blows*, and every soldier in the way takes some of it: 5.6 m through a thin crowd, half of that in a thick one, and there he is in the middle of them (`intoCrowd`, weapons/dash.js) |
| Dash twice without need | the second one is short, and one stumbles 0.4 s at its end |
| Close a ring round almost nobody (under 10) | the embers go out for nothing, a dull puff, and the brush is dry: no line for 1.5 s |
| Strike into the air | the brush goes on alone: 0.5 s without guard. The third blow into the air: 0.8 s. With nobody within 6 m it costs nothing and does not slow him |
| Strike at shields from the front | it bounces, one is open for 0.4 s, and the shield bearer strikes back. It breaks nobody, but the shields reel back a step; whoever stands in the middle of them knocks a lane open where he strikes |
| Let the line lie where fire walks | lantern bearers light it: the flame runs along the line **to the hero** in about 1.5 s. Close the ring before (then it is a great one), or let go of the line, or it bursts at his feet for 25 health |
| Let a flag fill | the block charges, part of it stays on him, and those behind it move up into its place: the space gets smaller |
| Miss an order | it happens, and the last giant wears it |
| Leave the hat | a thief brings it to the captain; while he wears it he strikes harder |
| Run away for long | the ranks close behind: every 12 s without a blow or a ring the free space shrinks by one row |
| Be hit three times within 6 s | the last embers go out, the music falls down to the drum alone |

And what is done well pays at once, with the same clearness: Right through, a ring at the last moment of a flag, three different things in a row, an order stopped in its last 5 s.

## 3. The Emperor's orders

Every 60 to 80 s the Emperor gives **an order**: a mark with the picture of a thing stands over that thing, or at the edge of the picture towards it, and a ring closes round the mark in 20 to 30 s. Somebody's first night has none, the next ones bring one kind after the other. The player can stop it or let it happen. Both are felt.

| Order | What one sees | Stopped | Not stopped |
|---|---|---|---|
| **Wake them** | a drum tower, the ranks beside it stir with every beat | strike the drum three times: they sleep on, a free great ring | the blocks beside it wake one after the other and come; if hardly any are left, that whole side of the field comes as a wall |
| **Take the colours down** | a cart with a pot of colour rolls to the gate, guards round it | break the cart: a choice at once, free | gone |
| **Close the circle** | the army draws a ring round **the hero**, red, 10 s | break out where it is thin, or strike its captain | a volley over everything inside, 45 health |
| one of its own in each place | the clay Emperor of the Pit, the dam of the River, the lanterns of the Town, the beacons of the Wall, the black ship of the Harbour, the lamps of the Hall | the place stays as it is | the place is harder for the rest of the night |

**The last giant wears what one let happen.** Every order that was carried out gives him a plate of armour (one more phase of guard), every one that was stopped takes something away: a hand that trembles, a cracked knee. One sees it on the scroll at the top beside his figure. So a night is a story of its own, and the end is earned.

**Captains** (night/captain.js): from the second minute one captain at a time leads his blocks. Half as tall again, black and gold, a name. While he stands, his blocks lock their shields: a ring breaks only the outer two ranks. He fights the hero himself: three clear blows, the third is slow. Right through, or a strike just after his third blow: he is open for 2 s; a ring with embers or four strikes bring him down. Then his blocks **panic**, drop everything and run for 5 s, and what one draws round them breaks completely.

## 4. Giants are fights

- Four phases for the great one (the Emperor and the Wave three), two for the first; from the second on the pause between two strings is 15 percent shorter. A phase: he attacks in strings of two or three blows with different times (never the same string twice running); one draws round the foot, or goes right through his last blow; he falls to his knee, **the heart in his chest opens, a lamp behind the shields, for 5 s: run in and strike it.** Only the heart counts. Then he rises, angrier, with something new: tears a pillar out, throws soldiers, jumps, sweeps the whole ground.
- The blocks stand round him and the hero like the wall of an arena. One cannot run away from him for a minute.
- First giant 45 to 70 s, great one 75 to 140 s against somebody who plays well. At the first try one loses to the great one.
- Every other kind (Serpent, Lion, Wheel, Wave, Hand, Emperor) has the same skeleton: a string, an opening, a heart.

## 5. Weight, without shaking and without glare

The camera does not shake: in the thickest crowd one must still see what happens. Weight comes from time, mass and sound:

- **Time** (`weigh(k)`, weapons/weight.js): the picture never stands still, not even for three pictures: a player takes that for a computer that cannot follow. When a giant strikes the ground or falls, everything runs at half speed for a third of a second and flows on, at most every 3 s. A great ring is shown in slow motion at most every 25 s (`shownSlow`, weapons/ring.js). The camera goes 3 % closer and back, softly, at rings over 100 and when the hero is hit. Only 'Strong heart' stops the world (0.85 s, with a picture of its own).
- **Mass:** nobody turns into dust at once. In a ring they first **crack** (bright lines in the clay, 0.12 s), then break from the edge to the middle in 0.25 s. Pieces are heavy: they fly low, fall fast, bounce once, stay. Everybody within 4 m outside is thrown on their back for 0.6 s, up to 8 m they duck. A strike pushes the whole front rank back into the second.
- **Resistance:** a crowd gives way like mud and leaves a furrow. A block that charges makes the ground jump: dust, stones, soldiers in its way fly.
- **Sound:** a blow has a body (60 to 90 Hz), a crack and a tail of falling clay; before every heavy enemy blow the battle goes silent for a moment; the music steps back but never breaks off.
- **Fewer things at once:** small numbers only for rings over 100, no words for ordinary things.
