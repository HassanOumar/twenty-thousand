# Reading the battle: nobody does anything without a visible reason

Soldiers who run to a spot and stand there, or who stand pale in their ranks, have a reason. The picture shows it.

**The test:** stop the picture at any moment and point at any group. Somebody who has played one night can say what these soldiers are doing, what happens next, and what to do about it.

## Three questions every behaviour answers without words

1. **What are they doing?** A look of their own: colour, pose, movement.
2. **How long will it last?** Whatever waits, fills up. A wait without a sign is a mistake.
3. **What should I do?** The sign itself shows it: a dashed circle = draw round this. Red on the ground = get away. Arrows = they will run here.

## The states

| What one sees | What it means | How it shows | What to do |
|---|---|---|---|
| Pale soldiers in ranks | asleep, harmless | bare clay, no ink, heads bowed, eyes shut, dust falling off, a slow breath that goes through the rank; never the grey of something switched off | a free ring, before they wake |
| Waking | a noise or the script woke them | ink rises from the feet, heads lift one after the other from the side of the noise, dust springs off | get away, or close the ring quickly |
| Loose soldiers | they hunt you, more and more of them, and never give up | dark ink, leaning forward, running | keep moving, lead them behind you, turn and draw round them |
| A block with a flag that fills | it will charge | a flag-bearer in its middle. The flag fills from the bottom with red, about 6 to 9 seconds. When it is full: stamp, spears down, arrows on the ground, charge. They pour along the red road as a stream, the quick ones first, the slow ones up to ten metres behind; some of them, or all, then turn round and stay on you | draw round them before the flag is full. A block in a ring drops its flag, and it burns |
| A block that breaks its ranks | they join the hunt | the flag falls, all of them run at you | lead them away, or ring them while they are still close together |
| A block that comes a field nearer | they close in on the beat of the drum | one block after the other sets out, in a bend, pulled out long, each man at his own pace; the flag points where they go | leave through the lane |
| Stepping back | the giant comes | they turn round and look at what they make room for, or kneel | rest, choose, draw |

**Only sleepers stand in ranks.** Whoever is awake belongs to a mob: a ragged heap, no two alike, and nobody in step with his neighbour. In step are only those who stamp before they run, and shields.

A block without a flag does not stand still. A flag that is full never waits longer.

## Signs on the ground: three colours, three meanings

Every colour on the ground has one meaning, everywhere, in all six places, by day and by night. If red stood for more than one thing (a danger, the own line, the dash, the stains of broken soldiers), nobody could learn it.

| Colour | Meaning | What it is used for |
|---|---|---|
| **Gold** | *mine: draw here* | my line of powder, the dash ring at my feet, the dashed circle round whatever wants to be ringed, the circle round a giant's foot and the small rings that are still needed |
| **Red** | *get out* | only what will hurt: a place or a lane that fills up, and is hit when it is full. A round place lies on top of every lane, with a dark ground and a dark edge there. Nothing else on the ground is red: no stain, no line, no decoration |
| **Ink arrows** | *they will run here* | where a block goes. Without red it does not hurt by itself |

- The hero is red as well (in the tale it is the only red that was left), so the figure is always found; what lies on the ground belongs to the table above.
- Stains and burnt marks of rings are scorched ink with a little gold, never a clear circle: a mark with a clean edge always means something. Painted circles of a place (the sundial of the pit) are broken, pale and never move.
- Wet ground shows water, ripples and a line that goes out in it, not just a dark round spot.
- A danger fills from the edge to the middle, always the same way, and the moment of the hit is the moment it is full.

**Few words, but never none.** Pictures, shapes and motion explain first. What one cannot see is said once, in one short sentence, at the moment it first matters:

- The first three nights begin with their goal under the bar at the top: "Break soldiers until the giant comes. Beat it to win."
- Until the first choice of a life, a slip hangs at the rope: "Jade fills this rope. When it is full, choose an upgrade." The first choices add: "You keep it until this night ends."
- After a night the pay says what it is: "+6,000 gunpowder", and until the first thing is bought: "Buys upgrades you keep for every night".
- In a night all else is one line of two to six words, said as an action ("Full flag: they attack", "Draw round it to heal"). All of them are in `src/pages/few-words.js`.
- A page has a heading, one sentence on what it is for where that is not plain, and then only names, numbers and pictures. Where one chooses (`src/pages/choice.js`), every choice has a picture, a name and one sentence.
- A number has its word beside it: "200 broken", "17,400 on the field".
- **No icon without its name.** A button says in plain words what it opens and what is chosen now ("Play as: The apprentice").
- **A card of the choice says two things.** The band says what it is good for (Stronger rings, Fights beside you, Stronger strikes, Keeps you alive), the card itself only *what* then happens. One card may add why it is the right one just now.

The page **"How to play"** begins with the whole game in six pictures: draw rings, strike, get off the red, pick up jade, beat the giant, spend gunpowder. The leaves after it are for looking things up: signs on the ground, fighting, common mistakes, soldiers. Each thing there has a name for what one sees, and a short whole sentence for what it means and what to do. It opens from the map and the pause.

The title screen shows only the name, one line and how to begin. Everything else is on the map.

**Larger text** makes the letters bigger, never the layout: font sizes in `style.css` and `phone.css` use `--t`, everything else `--u`. No page may lose a word at the edge of the screen, with either size, down to a phone.

## One new thing at a time

- In the first night there are only: sleeping ranks, loose soldiers, blocks with a flag, **one** special kind (sweepers), the giant. Every later night brings at most two new kinds, and says so before it begins.
- **Nothing is explained before it happens.** One sees, tries and finds out. Whoever gets the same thing wrong several times in a row (mostly two or three times, `NEED` in `src/pages/stuck.js`) gets a hint: an ink circle closes round the thing and two to six words say what to do, for 3.4 seconds, at most three times in a life for each thing. It can be switched off ("No hints").
- **How to play** also keeps every kind and state one has met, as a small moving picture with its sentence. It opens from the pause as well, because that is where one wonders.
