import { describe, expect, it } from 'vitest';
import type { DrawnShape_Serialize } from '@/bindings';
import { THEME_STYLES } from '../theme/slide-themes';
import { planFreeDrawing } from './plan-free-drawing';
import { evenRuler } from './testing/even-ruler';

const planned = (shape: DrawnShape_Serialize, theme = THEME_STYLES.clean) => {
	const [item] = planFreeDrawing({ key: 'a', title: 'A claim', shapes: [shape] }, theme, evenRuler);
	if (!item) throw new Error('Nothing was planned.');
	return item;
};
const box = { x: 100, y: 100, width: 400, height: 200 };

describe('planFreeDrawing', () => {
	it('wraps and centers the words inside a box', () => {
		const { text } = planned({
			kind: 'rectangle',
			...box,
			text: 'Words that need two lines',
			fontSize: 40,
		});
		expect(text?.lines).toEqual(['Words that need', 'two lines']);
		const middle = (text?.area.y ?? 0) + (text?.area.height ?? 0) / 2;
		expect(middle).toBe(200);
	});

	it('picks a readable color for words on a filled box', () => {
		const { ink, onAccent } = THEME_STYLES.clean;
		expect(
			planned({ kind: 'rectangle', ...box, text: 'Go', fill: '#000000' }).text?.color,
		).not.toBe(ink);
		expect(
			planned({ kind: 'rectangle', ...box, text: 'Go', fill: '#ffffff' }).text?.color,
		).not.toBe(onAccent);
	});

	it('gives a shape without colors an outline, so it never disappears', () => {
		const [shape] = planned({ kind: 'ellipse', ...box }).shapes;
		expect(shape).toMatchObject({ stroke: THEME_STYLES.clean.ink, fill: undefined });
	});

	it('keeps the lines and spaces of code', () => {
		const code = 'if (ready) {\n  start();\n}';
		const { text } = planned({ kind: 'text', x: 0, y: 0, width: 50, text: code, font: 'code' });
		expect(text?.lines).toEqual(code.split('\n'));
	});

	it("writes the slide's title where the agent placed it, in the theme's own case", () => {
		const { text } = planned({ kind: 'title', x: 100, y: 80 }, THEME_STYLES.poster);
		expect(text).toMatchObject({ words: 'A CLAIM', wordsBeforeCapitals: 'A claim' });
	});

	it('closes a filled line into a shape', () => {
		const points: [number, number][] = [
			[0, 0],
			[100, 0],
			[50, 80],
		];
		expect(planned({ kind: 'line', points, fill: 'accent' }).shapes[0]).toMatchObject({
			points: [...points, [0, 0]],
		});
	});
});
