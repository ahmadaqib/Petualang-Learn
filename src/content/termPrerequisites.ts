import type { Lesson, Mode, Profile, World } from './schema';
import { isWorldUnlocked } from '@/engine/unlock';

/**
 * A lesson may only use a term the learner has surely met. "Surely" follows the real unlock rules: a world can be
 * opened as soon as its prerequisite bosses are passed, so only those worlds (and earlier main lessons of the same
 * world) count as taught. File order is not enough: Pro opens Jalur B after A1 and A4, long before A11 or A12.
 */

export interface TermGap {
  lessonId: string;
  mode: Mode;
  termId: string;
}

function probeProfile(mode: Mode, passed: string[]): Profile {
  return {
    mode,
    bosses: Object.fromEntries(passed.map((id) => [id, { passed: true, best: 1, attempts: 1 }])),
  } as unknown as Profile;
}

/** Worlds whose boss must be passed before `world` opens, found by asking unlock.ts itself, then made transitive. */
export function requiredWorlds(world: World, worlds: World[], mode: Mode): Set<string> {
  const direct = (w: World) => {
    const others = worlds.filter((o) => o.id !== w.id).map((o) => o.id);
    return others.filter((x) => !isWorldUnlocked(w, probeProfile(mode, others.filter((o) => o !== x)), worlds));
  };
  const byId = new Map(worlds.map((w) => [w.id, w]));
  const out = new Set<string>();
  const stack = direct(world);
  while (stack.length) {
    const id = stack.pop()!;
    if (out.has(id)) continue;
    out.add(id);
    const w = byId.get(id);
    if (w) stack.push(...direct(w));
  }
  return out;
}

/** Terms a Junior learner actually sees: glossary links in story and concept cards that Junior is shown. */
function juniorLinkedTerms(lesson: Lesson): Set<string> {
  const out = new Set<string>();
  for (const step of lesson.steps) {
    if (step.kind !== 'story' && step.kind !== 'concept') continue;
    if (step.kind === 'concept' && step.modes && !step.modes.includes('junior')) continue;
    for (const seg of step.body) {
      if (seg.t === 'term' && (!seg.modes || seg.modes.includes('junior'))) out.add(seg.termId);
    }
  }
  return out;
}

const mainLessons = (world: World, lessons: Record<string, Lesson>, mode: Mode) =>
  world.lessons.map((id) => lessons[id]).filter((l): l is Lesson => Boolean(l && l.modes.includes(mode)));

export function findTermGaps(worlds: World[], lessons: Record<string, Lesson>): TermGap[] {
  const gaps: TermGap[] = [];
  for (const mode of ['junior', 'pro'] as const) {
    for (const world of worlds) {
      const taught = new Set<string>();
      for (const id of requiredWorlds(world, worlds, mode)) {
        const w = worlds.find((x) => x.id === id);
        if (w) {
          for (const l of mainLessons(w, lessons, mode)) {
            for (const t of [...l.introducesTerms, ...(l.recapsTerms ?? [])]) taught.add(t);
          }
        }
      }
      // Main lessons in order; side quests are optional, so they teach nothing to the lessons after them.
      const inWorld = [...world.lessons, ...world.sideQuests]
        .map((id) => lessons[id])
        .filter((l): l is Lesson => Boolean(l && l.modes.includes(mode)));
      const seen = new Set(taught);
      for (const lesson of inWorld) {
        const own = new Set([...seen, ...lesson.introducesTerms, ...(lesson.recapsTerms ?? [])]);
        // usesTerms is written for the Pro text. Junior only meets a term where its card links it.
        const used = mode === 'junior' ? lesson.usesTerms.filter((id) => juniorLinkedTerms(lesson).has(id)) : lesson.usesTerms;
        for (const termId of used) {
          if (!own.has(termId)) gaps.push({ lessonId: lesson.id, mode, termId });
        }
        // A main lesson that explains a term in its own text (recapsTerms) teaches it to the lessons after it.
        if (!lesson.isSideQuest) for (const t of [...lesson.introducesTerms, ...(lesson.recapsTerms ?? [])]) seen.add(t);
      }
    }
  }
  return gaps;
}
