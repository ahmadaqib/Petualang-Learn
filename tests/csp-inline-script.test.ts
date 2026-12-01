// @vitest-environment node
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';

// index.html sets the theme before the app loads, so a dark-mode learner never sees a light flash. The production
// CSP only allows that inline script by its hash: editing the script without updating vercel.json silently breaks it.
it('CSP produksi mengizinkan skrip tema inline di index.html lewat hash-nya', () => {
  const html = readFileSync(resolve(__dirname, '../index.html'), 'utf8');
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const vercel = JSON.parse(readFileSync(resolve(__dirname, '../vercel.json'), 'utf8'));
  const csp: string = vercel.headers[0].headers.find((h: { key: string }) => h.key === 'Content-Security-Policy').value;
  const scriptSrc = csp.split(';').map((d) => d.trim()).find((d) => d.startsWith('script-src'))!;
  for (const body of inline) {
    const hash = `'sha256-${createHash('sha256').update(body).digest('base64')}'`;
    expect(scriptSrc, 'update the hash in vercel.json script-src').toContain(hash);
  }
  expect(scriptSrc).not.toContain("'unsafe-inline'");
});
