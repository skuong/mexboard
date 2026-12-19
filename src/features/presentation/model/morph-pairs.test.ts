import { describe, expect, it } from 'vitest';
import { buildDeck } from './deck';
import { MORPH_KEY } from './morph-key';
import { morphingElementIds, planMorphs } from './morph-pairs';
import { element, frame } from './testing/scene-fixtures';

const morphSlide = { transition: 'morph' as const };
const named = (id: string, frameId: string, key: string) =>
	element(id, { frameId, customData: { [MORPH_KEY]: key } });
const text = (id: string, frameId: string, words: string, fields = {}) =>
	element(id, { frameId, type: 'text', text: words, originalText: words, ...fields });

function plans(elements: Parameters<typeof buildDeck>[0]) {
	return planMorphs(elements, buildDeck(elements));
}

describe('planMorphs', () => {
	it('pairs a copy with its original by morph name', () => {
		const result = plans([
			frame('a', { x: 0 }),
			frame('b', { x: 2000 }, morphSlide),
			element('box', { frameId: 'a' }),
			named('box-copy', 'b', 'box'),
		]);
		expect(result).toEqual({ b: [{ fromId: 'box', toId: 'box-copy' }] });
	});

	it('pairs text and labelled shapes by the words they show', () => {
		const result = plans([
			frame('a', { x: 0 }),
			frame('b', { x: 2000 }, morphSlide),
			text('title-a', 'a', 'Roadmap'),
			text('title-b', 'b', 'Roadmap'),
			element('card-a', { frameId: 'a', boundElements: [{ id: 'label-a', type: 'text' }] }),
			text('label-a', 'a', 'Launch', { containerId: 'card-a' }),
			element('card-b', { frameId: 'b', boundElements: [{ id: 'label-b', type: 'text' }] }),
			text('label-b', 'b', 'Launch', { containerId: 'card-b' }),
		]);
		expect(result.b).toEqual([
			{ fromId: 'title-a', toId: 'title-b' },
			{ fromId: 'card-a', toId: 'card-b' },
		]);
	});

	it('pairs nothing for words used twice on a slide', () => {
		const result = plans([
			frame('a', { x: 0 }),
			frame('b', { x: 2000 }, morphSlide),
			text('one', 'a', 'Step'),
			text('two', 'a', 'Step'),
			text('three', 'b', 'Step'),
		]);
		expect(result.b).toEqual([]);
	});

	it('plans only slides that arrive by Morph', () => {
		const result = plans([
			frame('a', { x: 0 }),
			frame('b', { x: 2000 }),
			element('box', { frameId: 'a' }),
			named('box-copy', 'b', 'box'),
		]);
		expect(result).toEqual({});
	});

	it('lists every shape that morphs', () => {
		expect(morphingElementIds({ b: [{ fromId: 'x', toId: 'y' }] })).toEqual(new Set(['x', 'y']));
	});
});
