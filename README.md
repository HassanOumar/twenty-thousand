# Twenty Thousand

*One brush against an army.*

**[Play it now in your browser](https://twenty-thousand.pages.dev/)**

[![A hero in red closes a ring of gunpowder round a crowd of soldiers and it explodes; then giants rise out of the army](docs/trailer.webp)](https://twenty-thousand.pages.dev/trailer.mp4)

[Watch the trailer with sound](https://twenty-thousand.pages.dev/trailer.mp4) (one minute)

You are the apprentice of a firework master, alone against twenty thousand clay soldiers. Wherever you run, your brush leaves a line of gunpowder. Run back to your own line and it is a ring. A ring explodes, with everybody inside.

So you want as many of them round you as you dare. That is the whole game, and it is harder than it sounds.

## Play

[Open the game](https://twenty-thousand.pages.dev/) in a browser with WebGL 2, or download `index.html` and open that: it works without the internet. There is nothing to install, and the save stays in your browser. Whoever wants to can install the page as an app (in the settings, in the address bar of the browser, or on an iPhone with "Add to Home Screen") and play it offline.

| | |
|---|---|
| Run | `W` `A` `S` `D` or the arrow keys |
| Strike | `J`, `F` or the left mouse button; every third strike is a heavy one |
| Ring | run a circle back to your own line; three sparks on the brush make the next ring much larger |
| Dash | `Space`; when it goes quiet a heavy blow is coming: dash through it |
| Choose an upgrade | `E`, then `1` `2` `3` |
| Keep the moment as a picture | `P` |
| Pause | `Esc` |

The keys can be changed in the settings. Gamepad and touch work too.

## Facts

![Twenty thousand dots, one for every soldier. A hero in red draws a ring of gunpowder round 1,600 of them and it explodes.](docs/army.svg)

Those are exactly 20,000 dots, one for every soldier in the title.

- **It is one file.** The pictures, the music, the story and the army fit in 3.5 MB, or 1.1 MB zipped.
- **Nothing in it was recorded, painted or downloaded.** The trailer is made by the game as well. Every sound, every note and every brush stroke is calculated on your computer while you play. There is no game engine and no library.
- **The title is not quite right.** 17,360 soldiers wait for you in the first night, 26,000 in the second.
- **Every soldier is really there.** They push, make room and break, one by one. The program that moves them all is 24 kB.
- **The giants are made of soldiers.** The army climbs on itself, and 2,800 to 3,600 of them become one body.
- **The music listens.** It is played live and grows with the night and with the fight round you.
- **The game watches how you play.** Play well and the army thinks of something new. Lose the same night again and again and it quietly holds back a little.
- **There is a lot to find:** 6 places, each with a second face, 22 upgrades, 11 pairs of them that do more together, 12 vows that make a night harder, 16 short tales and 84 badges.
- **The testers are programs.** They play all six places without a screen in about half a minute.

<details>
<summary>One more, but it gives something away</summary>

In the last place 100,000 soldiers stand in the hall.

</details>

### How it was made

By AI, directed by a human: one lead agent and 44 helpers (Claude). It took about a day and a half, more than 900 commits and 77,000 lines of code. Twelve of the helpers had only one job: to play the game or read its story as if they had never seen it, and complain.

## Build

You need [Node.js](https://nodejs.org) 22 or newer, and nothing else.

```
node tools/build.mjs               joins src/ into dist/twenty-thousand.html
node tools/build.mjs index.html    the same, into the page that lies here ready to play
node tools/check.mjs               builds, then plays all six places and tests the fight without a browser, about half a minute
```

## Where things are

| Folder | What is in it |
|---|---|
| `src/` | the game: plain JavaScript, one folder for each subject. All files share one scope and are joined in the order of `src/order.txt` |
| `docs/DESIGN.md` | how the game and its code are made, part by part |
| `docs/FIGHT.md` | the rules of the fight |
| `docs/READING.md` | how the picture tells what soldiers do and what a sign means |
| `docs/STORY.md` | the tale, scene by scene |
| `tools/` | build, checks, test players, sound without the game, the trailer, the army of dots |

The documents and the story files tell the whole tale, the ending too. Play first.

More tools, each explained in its first lines:

```
node tools/bots.mjs all pit 3                  test players show how hard a night is
node tools/site.mjs                            makes dist/pages, the folder that is put online: the game as an app that can be installed
node tools/listen.mjs                          builds tools/listen.html, a page to hear every sound
node tools/look.mjs <page.html> <steps.mjs>    opens a page in a hidden browser and takes pictures
node tools/look.mjs <page.html> tools/settings.mjs    switches every setting in a night and measures that it does something
```

`look.mjs` and `trailer.mjs` are written for Windows and need [Playwright](https://playwright.dev); set the environment variable `PLAYWRIGHT` to the path of `playwright-core/index.mjs`. After a change to `tools/army.c`, `node tools/wasm.mjs` needs clang.

## Licence

[MIT](LICENSE)
