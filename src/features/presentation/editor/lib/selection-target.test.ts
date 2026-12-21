import { describe, expect, it } from 'vitest';
import { buildDeck } from '../../model/deck';
import { element, frame } from '../../model/testing/scene-fixtures';
import { selectionTarget } from './selection-target';

const scene = [
	frame('first', { x: 0 }),
	frame('second', { x: 2000 }),
	element('a', { frameId: 'first' }),
	element('b', { frameId: 'second' }),
	element('c', { frameId: 'second' }),
];
const slides = buildDeck(scene);

describe('selectionTarget', () => {
	it('offers a Morph pair for one shape on each of two slides, earlier slide first', () => {
		const target = selectionTarget(['b', 'a'], scene, slides);
		expect(target.kind).toBe('morphPair');
		if (target.kind !== 'morphPair') return;
		expect([target.earlier.element.id, target.later.element.id]).toEqual(['a', 'b']);
	});

	it('still treats shapes spread over slides as outside one slide when there are more than two', () => {
		expect(selectionTarget(['a', 'b', 'c'], scene, slides).kind).toBe('outsideSlide');
	});

	it('animates two shapes on the same slide', () => {
		expect(selectionTarget(['b', 'c'], scene, slides).kind).toBe('elements');
	});
});
