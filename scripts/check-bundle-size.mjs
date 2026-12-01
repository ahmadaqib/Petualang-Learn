// Fails the build when what a first visit downloads grows past the budget (gzip, as served on slow mobile data).
// Initial JS = the entry script plus every chunk it imports statically. Lazy pages and worlds are not counted.
// Raise a budget only on purpose, in the same change that explains why.
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const BUDGET = { js: 153_000, css: 19_000 };
const dist = new URL('../dist/', import.meta.url);
const read = (path) => readFileSync(new URL(path, dist));

const html = read('index.html').toString();
const entries = [...html.matchAll(/(?:src|href)="\/assets\/([^"]+\.(?:js|css))"/g)].map((m) => m[1]);

const js = new Set();
const queue = entries.filter((f) => f.endsWith('.js'));
while (queue.length) {
  const file = queue.shift();
  if (js.has(file)) continue;
  js.add(file);
  const code = read(`assets/${file}`).toString();
  for (const m of code.matchAll(/(?:^|[;}\s])import\s*(?:[^"()]*?from\s*)?"\.\/([^"]+\.js)"/g)) queue.push(m[1]);
}

const gz = (file) => gzipSync(read(`assets/${file}`)).length;
const jsTotal = [...js].reduce((sum, f) => sum + gz(f), 0);
const cssTotal = entries.filter((f) => f.endsWith('.css')).reduce((sum, f) => sum + gz(f), 0);

const kb = (n) => `${(n / 1000).toFixed(1)} KB`;
console.log(`Initial JS ${kb(jsTotal)} / ${kb(BUDGET.js)} gzip (${[...js].join(', ')})`);
console.log(`Initial CSS ${kb(cssTotal)} / ${kb(BUDGET.css)} gzip`);
if (jsTotal > BUDGET.js || cssTotal > BUDGET.css) {
  console.error('Bundle budget exceeded. Lazy-load the new code or explain the increase and raise the budget.');
  process.exit(1);
}
