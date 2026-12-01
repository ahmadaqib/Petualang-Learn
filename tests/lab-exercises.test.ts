import { describe, expect, it } from 'vitest';
import { LAB_EXERCISES } from '@/content/labExercises';
import { buildLabDocument, clearLab, loadLabDone, runLabChecks, saveLabDone, LAB_SANDBOX } from '@/engine/labCheck';

// A correct answer for each task, written the way a learner would.
const SOLUTIONS: Record<string, { html?: string; css?: string }> = {
  'lab-a02-1': { html: '<h1>Toko Rani</h1>\n<p>Selamat datang di toko kami.</p>' },
  'lab-a02-2': { html: '<h1>Toko Rani</h1><h2>Barang hari ini</h2><ul><li>Roti</li><li>Kue</li><li>Donat</li></ul>' },
  'lab-a02-3': { html: '<h1>Toko Rani</h1><img src="logo.png" alt="Logo Toko Rani">' },
  'lab-a02-4': { html: '<header>Toko Rani</header><main>Daftar barang</main><footer>Hubungi kami</footer>' },
  'lab-a03-1': { css: 'h1 { color: #1f6feb; }' },
  'lab-a03-2': { css: '.kartu { border: 2px solid #1f2340; padding: 16px; }' },
  'lab-a03-3': { css: '.daftar { display: flex; } .kartu { padding: 16px; }' },
  'lab-a03-4': { css: '.tombol { padding: 12px 20px; border-radius: 12px; }' },
};

// Like the real preview: a same-origin iframe, so computed styles come from the rendered stylesheet.
function render(html: string, css: string): Document {
  const frame = document.createElement('iframe');
  document.body.appendChild(frame);
  const doc = frame.contentDocument!;
  doc.open();
  doc.write(buildLabDocument(html, css));
  doc.close();
  return doc;
}

describe('Bengkel Kode', () => {
  it('pratinjau tidak pernah menjalankan skrip', () => {
    expect(LAB_SANDBOX).not.toContain('allow-scripts');
  });

  for (const ex of LAB_EXERCISES) {
    it(`${ex.id}: kode awal belum lulus, jawaban yang benar lulus`, () => {
      const start = runLabChecks(render(ex.starterHtml, ex.starterCss ?? ''), ex.checks);
      expect(start.every((r) => r.ok), 'starter should not pass').toBe(false);
      const sol = SOLUTIONS[ex.id];
      expect(sol, `no solution for ${ex.id}`).toBeDefined();
      const end = runLabChecks(render(sol.html ?? ex.starterHtml, sol.css ?? ex.starterCss ?? ''), ex.checks);
      expect(end.filter((r) => !r.ok).map((r) => r.message)).toEqual([]);
    });
  }

  it('menyimpan latihan selesai per profil, di luar data profil utama', () => {
    saveLabDone('p1', new Set(['lab-a02-1']));
    expect([...loadLabDone('p1')]).toEqual(['lab-a02-1']);
    expect(loadLabDone('p2').size).toBe(0);
    clearLab('p1');
    expect(loadLabDone('p1').size).toBe(0);
  });
});
