import { beforeEach, describe, expect, it } from 'vitest';
import { XP_RULES, calculateLessonXp, calculateLessonXpWithReplay } from '../src/engine/scoring';
import { useAppStore } from '../src/store/useAppStore';
import { formatLocalDate } from '../src/engine/date';

const run = { firstTryCorrect: 4, retryCorrect: 0, stars: 3 as const };
const full = calculateLessonXp(run); // 4*10 + 20 + 15 = 75
const practice = Math.round(full * XP_RULES.REPLAY_PRACTICE_RATIO);

describe('XP ulang pelajaran', () => {
  it('penyelesaian pertama tetap mendapat XP penuh', () => {
    expect(calculateLessonXpWithReplay({ ...run, today: '2026-12-01' })).toEqual({ xpEarned: full });
    // Saved mid-lesson, never completed.
    expect(calculateLessonXpWithReplay({ ...run, prev: { stars: 0, attempts: 0 }, today: '2026-12-01' }).xpEarned).toBe(full);
  });

  it('pelajaran yang terbuka lewat tes penempatan tetap mendapat XP penuh saat benar-benar dimainkan', () => {
    const placed = { stars: 1 as const, completedAt: '2026-11-01', attempts: 1, placed: true };
    expect(calculateLessonXpWithReplay({ ...run, prev: placed, today: '2026-12-01' }).xpEarned).toBe(full);
    // Placement written before `placed` existed: one 1-star attempt.
    const legacy = { stars: 1 as const, completedAt: '2026-11-01', attempts: 1 };
    expect(calculateLessonXpWithReplay({ ...run, prev: legacy, today: '2026-12-01' }).xpEarned).toBe(full);
  });

  it('ulang tanpa kenaikan bintang hanya mendapat XP latihan, sekali per hari', () => {
    const prev = { stars: 3 as const, completedAt: '2026-11-01', attempts: 2 };
    const first = calculateLessonXpWithReplay({ ...run, prev, today: '2026-12-01' });
    expect(first).toEqual({ xpEarned: practice, replay: { practiceXp: practice, starBonusXp: 0 } });
    const again = calculateLessonXpWithReplay({ ...run, prev: { ...prev, lastPracticeXpDate: '2026-12-01' }, today: '2026-12-01' });
    expect(again.xpEarned).toBe(0);
    const nextDay = calculateLessonXpWithReplay({ ...run, prev: { ...prev, lastPracticeXpDate: '2026-12-01' }, today: '2026-12-02' });
    expect(nextDay.xpEarned).toBe(practice);
  });

  it('mencapai ★★★ pertama kali saat ulang memberi bonus bintang', () => {
    const prev = { stars: 2 as const, completedAt: '2026-11-01', attempts: 2, lastPracticeXpDate: '2026-12-01' };
    const res = calculateLessonXpWithReplay({ ...run, prev, today: '2026-12-01' });
    expect(res).toEqual({ xpEarned: XP_RULES.THREE_STAR_BONUS, replay: { practiceXp: 0, starBonusXp: XP_RULES.THREE_STAR_BONUS } });
  });
});

describe('store: XP ulang tidak pernah mengurangi progres', () => {
  beforeEach(() => {
    localStorage.clear();
    useAppStore.setState({ schemaVersion: 1, activeProfileId: '', profiles: {} });
  });

  it('mengulang dua kali di hari yang sama tidak menambah XP lagi, dan XP lama tetap', () => {
    const store = useAppStore.getState();
    const id = store.createProfile({ nickname: 'Raka', avatar: 'robot', mode: 'junior' })!;
    const params = { lessonId: 'a01-l01', firstTryCorrect: 4, retryCorrect: 0, totalQuestions: 4, reviewCardIds: [] };
    expect(useAppStore.getState().completeLesson(params).xpEarned).toBe(full);
    const second = useAppStore.getState().completeLesson(params);
    expect(second.xpEarned).toBe(practice);
    expect(second.replay).toEqual({ practiceXp: practice, starBonusXp: 0 });
    expect(useAppStore.getState().completeLesson(params).xpEarned).toBe(0);
    const p = useAppStore.getState().profiles[id];
    expect(p.xp).toBe(full + practice);
    expect(p.lessons['a01-l01'].stars).toBe(3);
    expect(p.lessons['a01-l01'].attempts).toBe(3);
    expect(p.lessons['a01-l01'].lastPracticeXpDate).toBe(formatLocalDate());
  });
});
