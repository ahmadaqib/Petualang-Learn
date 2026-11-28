import { describe, expect, it } from 'vitest';
import { shuffleAnswerChoices } from '@/content/shuffleChoices';

const question = (id: string, withUnknown = false) => ({
  id,
  type: 'mcq',
  answer: 'right',
  choices: [
    { id: 'right', label: 'Benar' },
    { id: 'b', label: 'B' },
    { id: 'c', label: 'C' },
    ...(withUnknown ? [{ id: 'unknown', label: 'Belum tahu' }] : []),
  ],
});

describe('shuffled answer choices', () => {
  it('moves the authored-first answer around, keeps every choice and "Belum tahu" last', () => {
    const lessons = Array.from({ length: 300 }, (_, i) => ({ id: 'l' + i, steps: [{ kind: 'question', question: question('q' + i, i % 2 === 0) }] }));
    shuffleAnswerChoices(lessons);
    const positions = [0, 0, 0];
    for (const [i, lesson] of lessons.entries()) {
      const ids = lesson.steps[0].question.choices.map((c) => c.id);
      expect([...ids].sort()).toEqual(i % 2 === 0 ? ['b', 'c', 'right', 'unknown'] : ['b', 'c', 'right']);
      if (i % 2 === 0) expect(ids.at(-1)).toBe('unknown');
      positions[ids.indexOf('right')] += 1;
    }
    // Each of the three places gets the right answer roughly a third of the time.
    for (const count of positions) expect(count).toBeGreaterThan(60);
  });

  it('shuffles a world once, even when the loader and the curriculum both reach it', () => {
    let calls = 0;
    const rng = () => { calls += 1; return 0.5; };
    const world = { anchors: { junior: [question('a')] } };
    shuffleAnswerChoices(world, rng);
    const after = world.anchors.junior[0].choices.map((c) => c.id);
    shuffleAnswerChoices(world, rng);
    expect(world.anchors.junior[0].choices.map((c) => c.id)).toEqual(after);
    expect(calls).toBe(2);
  });

  it('leaves true/false and non-choice questions alone', () => {
    const tf = { id: 't', type: 'tf', answer: true };
    const order = { id: 'o', type: 'order', items: [{ id: '1' }, { id: '2' }], answer: ['1', '2'] };
    shuffleAnswerChoices([tf, order]);
    expect(tf).toEqual({ id: 't', type: 'tf', answer: true });
    expect(order.items.map((i) => i.id)).toEqual(['1', '2']);
  });
});
