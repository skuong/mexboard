import { describe, expect, it } from 'vitest';
import { buildDeck } from './deck';
import { animated, element, frame, step } from './testing/scene-fixtures';

describe('buildDeck', () => {
	it('makes one slide per frame, saved order first, then by canvas position', () => {
		const slides = buildDeck([
			frame('right', { x: 2000, y: 10 }),
			frame('left', { x: 0, y: 0 }),
			frame('below', { x: 0, y: 2000 }),
			frame('pinned', { x: 5000, y: 5000 }, { order: 0 }),
		]);
		expect(slides.map((slide) => slide.frameId)).toEqual(['pinned', 'left', 'right', 'below']);
	});

	it('names unnamed frames by their place in the deck', () => {
		const slides = buildDeck([frame('a', { name: 'Intro' }), frame('b', { x: 2000 })]);
		expect(slides.map((slide) => slide.name)).toEqual(['Intro', 'Slide 2']);
	});

	it('leaves out deleted frames and elements', () => {
		const slides = buildDeck([
			frame('gone', { isDeleted: true }),
			frame('kept'),
			element('removed', { frameId: 'kept', isDeleted: true }),
			element('shape', { frameId: 'kept' }),
		]);
		expect(slides).toHaveLength(1);
		expect(slides[0].elementIds).toEqual(['shape']);
	});

	it('groups elements that share a step and sorts steps by order', () => {
		const second = step('second', { order: 2 });
		const first = step('first', { order: 1 });
		const slides = buildDeck([
			frame('f'),
			animated('a', 'f', second),
			animated('b', 'f', first),
			animated('c', 'f', second),
		]);
		const steps = slides[0].clicks.flatMap((click) => click.steps);
		expect(steps.map(({ step, elementIds }) => [step.id, elementIds])).toEqual([
			['first', ['b']],
			['second', ['a', 'c']],
		]);
	});

	it('animates a label together with the shape that holds it', () => {
		const slides = buildDeck([
			frame('f'),
			animated('box', 'f', step('s')),
			element('label', { type: 'text', containerId: 'box', frameId: 'f', text: 'Hi' }),
		]);
		expect(slides[0].clicks[1].steps[0].elementIds).toEqual(['box', 'label']);
	});

	it('ignores an animation it cannot read', () => {
		const slides = buildDeck([
			frame('f'),
			element('broken', { frameId: 'f', customData: { mexboardBuild: { effect: 'sketchIn' } } }),
		]);
		expect(slides[0].clicks).toEqual([{ steps: [] }]);
	});
});
