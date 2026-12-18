import { describe, expect, it } from 'vitest';
import { buildDeck } from './deck';
import {
	exitingStepIds,
	type StepState,
	stepVisibilities,
	visibilityAtClick,
} from './step-visibility';
import { animated, frame, step } from './testing/scene-fixtures';

describe('visibilityAtClick', () => {
	it('hides a step until its click and applies its exit on the click after', () => {
		expect(visibilityAtClick(1, 'dim', 0)).toBe('hidden');
		expect(visibilityAtClick(1, 'dim', 1)).toBe('visible');
		expect(visibilityAtClick(1, 'dim', 2)).toBe('dimmed');
		expect(visibilityAtClick(1, 'fadeOut', 2)).toBe('hidden');
		expect(visibilityAtClick(1, 'stay', 5)).toBe('visible');
	});
});

const byStepId = (states: StepState[]) =>
	Object.fromEntries(states.map(({ stepId, visibility }) => [stepId, visibility]));

describe('stepVisibilities', () => {
	const slides = buildDeck([
		frame('one'),
		animated('a', 'one', step('a', { exit: 'fadeOut' })),
		animated('b', 'one', step('b', { order: 1 })),
		frame('two', { x: 2000 }),
		animated('c', 'two', step('c')),
	]);

	it('shows earlier slides at their end and hides what later slides animate', () => {
		const visible = stepVisibilities(slides, { slideIndex: 1, clickIndex: 0 });
		expect(byStepId(visible)).toEqual({ a: 'hidden', b: 'visible', c: 'hidden' });
	});

	it('follows the clicks on the current slide', () => {
		const visible = stepVisibilities(slides, { slideIndex: 0, clickIndex: 1 });
		expect(byStepId(visible)).toEqual({ a: 'visible', b: 'hidden', c: 'hidden' });
	});

	it('lists the steps that leave when the next click starts', () => {
		expect(exitingStepIds(slides[0], 2)).toEqual(['a']);
		expect(exitingStepIds(slides[0], 1)).toEqual([]);
	});
});
