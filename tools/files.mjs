// Where the parts of the game are. They are called by folder and name, as in `night/danger.js`; src/order.txt says in which order the scripts are joined.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'),
  src = path.join(root, 'src');

const known = fs
  .readdirSync(src, { withFileTypes: true, recursive: true })
  .filter((e) => e.isFile())
  .map((e) => path.relative(src, path.join(e.parentPath, e.name)).replaceAll('\\', '/'));
export const pathOf = (name) => path.join(src, name);
export const read = (name) => fs.readFileSync(pathOf(name), 'utf8');
// the scripts, in the order in which they are joined
export function scripts() {
  const order = read('order.txt').split(/\r?\n/).filter((l) => l && !l.startsWith('#')),
    missing = known.filter((f) => f.endsWith('.js') && !order.includes(f)),
    gone = order.filter((f) => !known.includes(f));
  if (missing.length) throw new Error(`not in src/order.txt: ${missing.join(', ')}`);
  if (gone.length) throw new Error(`in src/order.txt, but there is no such file: ${gone.join(', ')}`);
  return order;
}
