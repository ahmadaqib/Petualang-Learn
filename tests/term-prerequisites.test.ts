import { describe, expect, it } from 'vitest';
import { LESSONS_BY_ID, WORLDS } from '@/content/curriculum';
import { findTermGaps, requiredWorlds } from '@/content/termPrerequisites';

const world = (id: string) => WORLDS.find((w) => w.id === id)!;

describe('istilah menurut jalur unlock', () => {
  it('mengikuti aturan unlock: Pro membuka Jalur B setelah A1 dan A4, Junior cukup A1', () => {
    expect([...requiredWorlds(world('b01'), WORLDS, 'junior')]).toEqual(['a01']);
    expect([...requiredWorlds(world('b01'), WORLDS, 'pro')].sort()).toEqual(['a01', 'a02', 'a03', 'a04']);
    // A12 is not on the way to B7 in Pro, so XSS taught there does not count for B7.
    expect(requiredWorlds(world('b07'), WORLDS, 'pro').has('a12')).toBe(false);
  });

  it('tidak ada pelajaran Pro yang memakai istilah sebelum pasti diajarkan', () => {
    expect(findTermGaps(WORLDS, LESSONS_BY_ID).filter((g) => g.mode === 'pro')).toEqual([]);
  });
});
