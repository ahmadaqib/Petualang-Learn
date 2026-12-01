import { describe, expect, it } from 'vitest';
import { LESSON_STUBS, WORLD_STUBS } from '@/components/map/MapPath';
import { getWorldStarStats, isBossUnlocked, isLessonUnlocked } from '@/engine/unlock';
import { createNewProfile } from '../src/store/useAppStore';

const DEMOTED = ['a07-l07', 'a07-l08', 'a08-l03', 'a08-l04'];
const world = (id: string) => WORLD_STUBS.find((w) => w.id === id)!;

function profileWith(mode: 'junior' | 'pro', done: string[]) {
  const p = createNewProfile({ nickname: 'Uji', avatar: 'robot', mode });
  for (const id of ['a01', 'a02', 'a03', 'a04', 'a05', 'a06', 'a07']) p.bosses[id] = { passed: true, best: 1, attempts: 1 };
  for (const id of done) p.lessons[id] = { stars: 3, completedAt: '2026-11-01', attempts: 1 };
  return p;
}

describe('penyeimbangan a07/a08 hanya melonggarkan', () => {
  it('pelajaran yang dipindah kini opsional, ID-nya tetap ada', () => {
    for (const id of DEMOTED) {
      expect(LESSON_STUBS[id], id).toBeDefined();
      expect(LESSON_STUBS[id].isSideQuest, id).toBe(true);
    }
  });

  it('boss terbuka tanpa pelajaran opsional, dan progres pelajaran itu tetap dihitung bintangnya di profil', () => {
    for (const mode of ['junior', 'pro'] as const) {
      const mains = ['a07', 'a08'].flatMap((w) => world(w).lessons);
      const p = profileWith(mode, mains);
      expect(isBossUnlocked(world('a07'), LESSON_STUBS, p, WORLD_STUBS), mode).toBe(true);
      expect(isBossUnlocked(world('a08'), LESSON_STUBS, p, WORLD_STUBS), mode).toBe(true);
    }
    const old = profileWith('pro', [...world('a07').lessons, ...DEMOTED]);
    expect(old.lessons['a07-l07'].stars).toBe(3);
    expect(getWorldStarStats(world('a07'), LESSON_STUBS, old).completedLessons).toBe(world('a07').lessons.length);
  });

  it('pelajaran yang sudah dimulai atau selesai tidak pernah terkunci lagi', () => {
    const p = profileWith('pro', ['a07-l06', 'a08-l02']);
    p.lessons['a08-l03'] = { stars: 0, stepIndex: 4, attempts: 1 }; // started before the move
    expect(isLessonUnlocked('a08-l03', world('a08'), LESSON_STUBS, p, WORLD_STUBS)).toBe(true);
    expect(isLessonUnlocked('a07-l07', world('a07'), LESSON_STUBS, p, WORLD_STUBS)).toBe(true);
  });
});
