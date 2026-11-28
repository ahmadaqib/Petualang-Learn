import { shuffleQuestionChoices } from '@/engine/queue';
import type { Question } from './schema';

/**
 * Authors write the correct answer first (96-100% of choice questions), so an unshuffled quiz is easy to
 * game. Each world's questions get their choices shuffled once per page load, when the world is first used.
 * Grading, progress and review cards go by choice id, never by position; "Belum tahu" stays last. The screen
 * and read-aloud both read the same question object, so they always agree. Retries reshuffle again (queue.ts).
 */
const CHOICE_TYPES = new Set(['mcq', 'analogy', 'why', 'scenario', 'limit']);
const done = new WeakSet<object>();

export function shuffleAnswerChoices(root: unknown, rng: () => number = Math.random): void {
  if (!root || typeof root !== 'object' || done.has(root)) return;
  done.add(root);
  if (Array.isArray(root)) {
    root.forEach((item) => shuffleAnswerChoices(item, rng));
    return;
  }
  const node = root as Record<string, unknown>;
  if (typeof node.type === 'string' && CHOICE_TYPES.has(node.type) && Array.isArray(node.choices) && typeof node.answer === 'string') {
    node.choices = (shuffleQuestionChoices(node as unknown as Question, rng) as { choices: unknown[] }).choices;
    return;
  }
  for (const value of Object.values(node)) shuffleAnswerChoices(value, rng);
}
