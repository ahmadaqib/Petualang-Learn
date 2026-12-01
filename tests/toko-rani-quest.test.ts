import { expect, it } from 'vitest';
import { WORLD_METAS } from '@/content/worldMeta';
import { TOKO_RANI_QUEST } from '@/content/tokoRani';

it('setiap dunia punya satu kalimat misi Toko Rani, pendek untuk Junior', () => {
  for (const w of WORLD_METAS) {
    const q = TOKO_RANI_QUEST[w.id];
    expect(q, w.id).toBeDefined();
    expect(q.junior!.split(/\s+/).length, `${w.id} junior`).toBeLessThanOrEqual(16);
    expect(q.pro.split(/\s+/).length, `${w.id} pro`).toBeLessThanOrEqual(18);
    expect(`${q.junior} ${q.pro}`).not.toMatch(/Pak Udin|Bu Laras|—/);
  }
  expect(TOKO_RANI_QUEST.a01.junior).toMatch(/Bisakah Toko Rani buka\?/);
  expect(TOKO_RANI_QUEST.b10.junior).toMatch(/Toko Rani siap buka/);
});
