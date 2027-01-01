import { describe, expect, it } from 'vitest';
import type { OutlineSlide_Serialize } from '@/bindings';
import { findDesignProblems } from './find-design-problems';
import { type DrawnPart, drawSlide, goodSlide } from './testing/drawn-slide-fixtures';

const slide: OutlineSlide_Serialize = {
	...goodSlide,
	bullets: [],
	shapes: [{ kind: 'text', x: 100, y: 100, text: 'Paste' }],
};
const at = (x: number, y: number, width: number, height: number) => ({ x, y, width, height });
const words = (fields: Record<string, unknown>): DrawnPart => ({
	role: 'drawn',
	text: 'Paste lag',
	fontSize: 40,
	strokeColor: '#1e1e1e',
	textAlign: 'left',
	...at(100, 300, 400, 50),
	...fields,
});
const box = (fields: Record<string, unknown>): DrawnPart => ({
	role: 'drawn',
	type: 'rectangle',
	backgroundColor: '#1971c2',
	fillStyle: 'solid',
	opacity: 100,
	...at(60, 260, 480, 140),
	...fields,
});
const rulesBrokenBy = (...parts: DrawnPart[]) =>
	findDesignProblems(drawSlide(slide, parts), [slide]).map(({ rule }) => rule);

describe('findDesignProblems on a free drawing', () => {
	it('has nothing to say about words that are large, apart and easy to read', () => {
		expect(rulesBrokenBy(words({}), words(at(100, 500, 400, 50)))).toEqual([]);
	});

	it('finds words on top of other words', () => {
		expect(rulesBrokenBy(words({}), words(at(150, 320, 400, 50)))).toEqual(['overlappingText']);
	});

	it('looks at the words, not at the empty end of their line', () => {
		expect(rulesBrokenBy(words({}), words(at(400, 300, 300, 50)))).toEqual([]);
	});

	it('finds words in nearly the color of the shape behind them', () => {
		expect(rulesBrokenBy(box({}), words({ strokeColor: '#1864ab' }))).toEqual(['lowContrast']);
		expect(rulesBrokenBy(box({}), words({ strokeColor: '#ffffff' }))).toEqual([]);
	});

	it('finds white words that no shape is behind', () => {
		expect(rulesBrokenBy(words({ strokeColor: '#ffffff' }), box({}))).toEqual(['lowContrast']);
	});

	it('finds a label taller than its box', () => {
		const label = words({
			containerId: 'goals-0',
			strokeColor: '#ffffff',
			...at(100, 200, 400, 260),
		});
		expect(rulesBrokenBy(box({}), label)).toEqual(['textPastShape']);
	});

	it('finds a word wider than its box', () => {
		const label = words({
			containerId: 'goals-0',
			strokeColor: '#ffffff',
			text: 'Synchronization'.repeat(2),
		});
		expect(rulesBrokenBy(box({}), label)).toEqual(['textPastShape']);
	});

	it('finds text too small for the back of the room', () => {
		expect(rulesBrokenBy(words({ fontSize: 14 }))).toEqual(['smallText']);
	});

	it('counts the clicks of a drawing', () => {
		const clicks = [1, 2, 3, 4, 5].map((click) => ({ kind: 'line' as const, click }));
		const busy = { ...slide, shapes: clicks };
		const rules = findDesignProblems(drawSlide(busy), [busy]).map(({ rule }) => rule);
		expect(rules).toContain('tooManyClicks');
	});
});
