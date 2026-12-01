// Text sizes in px ignore the text-size setting (100/115/130%) and the larger Junior scale.
// Use a token (pw-small, pw-kicker, text-[length:var(--fs-micro)]) or a rem value instead.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../src/', import.meta.url));
const hits = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.(tsx?|css)$/.test(name)) {
      readFileSync(path, 'utf8').split('\n').forEach((line, i) => {
        for (const m of line.matchAll(/text-\[\d+(?:\.\d+)?px\]/g)) hits.push(`${path.slice(root.length)}:${i + 1} ${m[0]}`);
      });
    }
  }
};
walk(root);
if (hits.length) {
  console.error(`Text sizes in px (${hits.length}). Use a type token or rem:\n${hits.join('\n')}`);
  process.exit(1);
}
console.log('No px text sizes.');
