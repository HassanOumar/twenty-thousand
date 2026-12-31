// Waiting in line. Several copies of the project may be at work on one computer, so a heavy program takes a ticket and waits for its turn: only a few
// simulations run at once (tools/sim.mjs does this by itself, whoever uses it), and at most three test browsers are open. One line for all copies of the project.
// Only Windows has this line; elsewhere nobody waits.
//   import { turn } from './line.mjs'; const giveBack = await turn('node');
// A ticket is a named pipe: it exists exactly as long as the program that opened it, however that program ends, also when it is stuck or was stopped by force.
// So nothing is left behind that has to be tidied, and the next one goes on at once.
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';

const PIPES = '\\\\.\\pipe\\';
// So many at once, for all copies of the project together. `check` is for tools/check.mjs: it is short, and others wait for it.
// `long` is one browser that may stay open for minutes, so that nobody who measures with --alone has to wait for it.
// Not four simulations: with three browsers beside them 8 cores are full, and pages no longer open within 30 s.
export const ROOM = { node: 3, check: 1, browser: 3, long: 1 };
const TIGHT = 1.5e9; // with less free memory than this nobody new begins: a computer that has to swap stands still
const nap = (ms) => new Promise((ok) => setTimeout(ok, ms)),
  alive = (pid) => {
    try {
      process.kill(pid, 0);
      return true;
    } catch (e) {
      return e.code === 'EPERM';
    }
  },
  now = () => String(Math.round((performance.timeOrigin + performance.now()) * 1000)).padStart(17, '0'),
  listen = (name) =>
    new Promise((ok, no) => {
      const s = net.createServer().on('error', no);
      s.listen(PIPES + name, () => ok(s));
      s.unref();
    });

// Who started this program is gone: nobody will read what it finds out.
const boss = process.ppid;
export const orphan = () => boss > 1 && !alive(boss);

// No lower priority on purpose: Windows already keeps programs without a window to the slow cores, and one with low priority comes last there: it gets
// 4% of a core instead of 95%, even with four fast cores idle, and keeps its place in the line all the time.

// Only one program at a time can have a name; null when somebody has it.
export const claim = (name) => listen(`tt-one-${name}`).catch(() => null);

// How many tickets are out for this room, waiting ones too
export const tickets = (room) => fs.readdirSync(PIPES).filter((t) => t.startsWith(`tt-${room}-`)).length;

// Waits until it is our turn. size: how many places it needs; wait: gives up after so many ms. A program started by another one that has a ticket uses the
// place of that one, so that two of them never wait for each other.
export async function turn(room, { size = 1, wait = Infinity } = {}) {
  if (process.platform !== 'win32') return () => {};
  const key = `TT_TICKETS_${room.toUpperCase()}`,
    name = `tt-${room}-${now()}-${size}-${process.pid}`;
  if (process.env[key]) return () => {};
  const server = await listen(name),
    from = Date.now();
  let told = 0;
  await nap(50); // a ticket with an earlier number may be about to appear
  for (;;) {
    let used = 0,
      ahead = 0;
    for (const t of fs.readdirSync(PIPES).sort()) {
      if (!t.startsWith(`tt-${room}-`)) continue;
      if (t >= name) break;
      used += +t.split('-')[3];
      ahead++;
    }
    if (used + size <= ROOM[room] && (os.freemem() > TIGHT || !ahead)) break;
    if (orphan()) process.exit(1);
    if (Date.now() - from > wait) {
      server.close();
      throw new Error(`no free ${room} for too long; try again later`);
    }
    if (Date.now() - from > told * 30000 + 3000) {
      told++;
      console.error(`waiting for a free place (${room}), ${ahead} before me`);
    }
    await nap(200 + 25 * ahead);
  }
  process.env[key] = name; // for the programs that this one starts
  return () => {
    server.close();
    delete process.env[key];
  };
}
