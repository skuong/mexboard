import { describe, expect, it } from 'vitest';
import { clickDurationMs, toSlideClicks } from './slide-clicks';
import { step } from './testing/scene-fixtures';

const untimed = (...steps: ReturnType<typeof step>[]) =>
	steps.map((buildStep) => ({ step: buildStep, elementIds: [buildStep.id] }));

describe('toSlideClicks', () => {
	it('starts a new click for each step that waits for a click', () => {
		const clicks = toSlideClicks(untimed(step('a'), step('b')));
		expect(clicks.map((click) => click.steps.map(({ step }) => step.id))).toEqual([
			[],
			['a'],
			['b'],
		]);
	});

	it('plays steps before the first click as soon as the slide appears', () => {
		const clicks = toSlideClicks(untimed(step('auto', { trigger: 'afterPrevious' }), step('b')));
		expect(clicks[0].steps.map(({ step }) => step.id)).toEqual(['auto']);
		expect(clicks[1].steps.map(({ step }) => step.id)).toEqual(['b']);
	});

	it('times steps with and after the previous one, plus their delay', () => {
		const clicks = toSlideClicks(
			untimed(
				step('a', { durationMs: 500, delayMs: 100 }),
				step('b', { trigger: 'withPrevious', delayMs: 50 }),
				step('c', { trigger: 'afterPrevious', durationMs: 300 }),
			),
		);
		expect(clicks[1].steps.map(({ startMs }) => startMs)).toEqual([100, 150, 950]);
		expect(clickDurationMs(clicks[1])).toBe(1250);
	});
});
