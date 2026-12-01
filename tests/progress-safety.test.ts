import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { ProfileSchema } from '@/content/schema';
import { WORLD_METAS } from '@/content/worldMeta';
import { STICKERS } from '@/content/stickers';
import { BADGES } from '@/content/badges';
import { GLOSSARY_TERMS } from '@/content/glossary';
import { PET_IDS, PET_PERSONALITIES } from '@/content/petContract';
import { migratePersistedState, useAppStore } from '../src/store/useAppStore';
import { PERSISTED_V2 } from './fixtures/persistedV2';

// Guard for progress already saved on users' devices (localStorage only, no server copy).
// See README "Menjaga progres pengguna".

const fixtureProfiles = PERSISTED_V2.state.profiles;

function progressOf(p: Record<string, unknown>) {
  const { settings: _s, mascot: _m, limitMistakes: _l, seenQuestionGuides: _g, ...core } = p;
  return core;
}

describe('progres tersimpan (persist v2) tetap utuh', () => {
  it('migrasi mempertahankan setiap profil, termasuk yang ditulis build lama', () => {
    const migrated = migratePersistedState(PERSISTED_V2.state);
    expect(Object.keys(migrated.profiles).sort()).toEqual(Object.keys(fixtureProfiles).sort());
    expect(migrated.activeProfileId).toBe('p-junior');
    for (const [id, raw] of Object.entries(fixtureProfiles)) {
      expect(progressOf(migrated.profiles[id] as unknown as Record<string, unknown>)).toEqual(
        progressOf(raw as unknown as Record<string, unknown>),
      );
    }
  });

  it('pengaturan yang tersimpan tidak diubah, termasuk pilihan pet', () => {
    const migrated = migratePersistedState(PERSISTED_V2.state);
    expect(migrated.profiles['p-junior'].settings).toEqual(fixtureProfiles['p-junior'].settings);
    expect(migrated.profiles['p-junior'].mascot).toEqual(fixtureProfiles['p-junior'].mascot);
    expect(migrated.profiles['p-pro'].settings.petPersonality).toBe('langsung');
  });

  it('build lama tetap membaca profil yang punya field tambahan dari build baru (rollback)', () => {
    const fromNewerBuild = {
      ...fixtureProfiles['p-junior'],
      futureField: { anything: true },
      lessons: {
        ...fixtureProfiles['p-junior'].lessons,
        'a01-l01': { ...fixtureProfiles['p-junior'].lessons['a01-l01'], futureLessonField: '2026-12-01' },
      },
      settings: { ...fixtureProfiles['p-junior'].settings, futureSetting: 1 },
    };
    const parsed = ProfileSchema.safeParse(fromNewerBuild);
    expect(parsed.success).toBe(true);
    expect(parsed.data?.xp).toBe(fixtureProfiles['p-junior'].xp);
    expect(parsed.data?.lessons['a01-l01'].stars).toBe(3);
  });
});

describe('kode ekspor PW1 lama tetap bisa diimpor', () => {
  beforeEach(() => {
    localStorage.clear();
    useAppStore.setState({ schemaVersion: 1, activeProfileId: '', profiles: {} });
  });

  it('mengimpor kode yang dibuat dari profil lama tanpa kehilangan progres', () => {
    const payload = { schemaVersion: 1, exportedAt: '2026-11-29', profile: fixtureProfiles['p-junior'] };
    const code = `PW1.${Buffer.from(JSON.stringify(payload)).toString('base64url')}`;
    useAppStore.getState().createProfile({ nickname: 'Baru', avatar: 'star', mode: 'junior' });
    const res = useAppStore.getState().importToActiveProfile(code);
    expect(res.ok).toBe(true);
    const state = useAppStore.getState();
    const restored = state.profiles[state.activeProfileId];
    expect(restored.xp).toBe(640);
    expect(restored.lessons).toEqual(fixtureProfiles['p-junior'].lessons);
    expect(restored.leitner).toEqual(fixtureProfiles['p-junior'].leitner);
    expect(restored.bosses).toEqual(fixtureProfiles['p-junior'].bosses);
    expect(restored.stickers).toEqual(['restoran']);
  });
});

// ---- ID snapshot: progress is keyed by these ids. Adding is fine; renaming or removing loses progress.
// To record intentional additions: UPDATE_ID_BASELINE=1 npx vitest run tests/progress-safety.test.ts

const BASELINE_PATH = resolve(__dirname, 'fixtures/content-ids.json');

async function collectIds(): Promise<Record<string, string[]>> {
  const { loadWorldBundle } = await import('@/content/worldLoader');
  const worlds: string[] = [];
  const lessons: string[] = [];
  const questions: string[] = [];
  const reviewCards: string[] = [];
  const anchors: string[] = [];
  for (const meta of WORLD_METAS) {
    const { world, lessons: ls } = await loadWorldBundle(meta.id);
    worlds.push(world.id);
    for (const a of [...world.anchors.junior, ...world.anchors.pro]) anchors.push(a.id);
    for (const l of ls) {
      lessons.push(l.id);
      for (const c of l.reviewCards) reviewCards.push(c.id);
      for (const s of l.steps) if (s.kind === 'question') questions.push(s.q.id);
    }
  }
  const uniq = (xs: string[]) => [...new Set(xs)].sort();
  return {
    worlds: uniq(worlds),
    lessons: uniq(lessons),
    questions: uniq(questions),
    reviewCards: uniq(reviewCards),
    anchors: uniq(anchors),
    stickers: uniq(STICKERS.map((s) => s.id)),
    badges: uniq(BADGES.map((b) => b.id)),
    glossaryTerms: uniq(GLOSSARY_TERMS.map((t) => t.id)),
    petIds: uniq([...PET_IDS]),
    petPersonalities: uniq([...PET_PERSONALITIES]),
  };
}

describe('ID konten tidak diganti atau dihapus', () => {
  it('setiap ID di baseline masih ada', async () => {
    const current = await collectIds();
    if (process.env.UPDATE_ID_BASELINE === '1') {
      writeFileSync(BASELINE_PATH, `${JSON.stringify(current, null, 2)}\n`);
    }
    const baseline = JSON.parse(readFileSync(BASELINE_PATH, 'utf8')) as Record<string, string[]>;
    const missing: Record<string, string[]> = {};
    for (const [kind, ids] of Object.entries(baseline)) {
      const now = new Set(current[kind] ?? []);
      const gone = ids.filter((id) => !now.has(id));
      if (gone.length) missing[kind] = gone;
    }
    expect(missing).toEqual({});
  }, 30_000);
});
