import { describe, expect, it } from 'vitest';
import type { DrawnShape_Serialize } from '@/bindings';
import { clickSteps, clicksInDrawing } from './click-steps';

const shapes: DrawnShape_Serialize[] = [
	{ kind: 'text', click: 1 },
	{ kind: 'arrow', click: 1 },
	{ kind: 'rectangle', click: 1 },
	{ kind: 'ellipse', click: 1 },
	{ kind: 'rectangle' },
	{ kind: 'text', click: 2, effect: 'rise' },
];

describe('clickSteps', () => {
	const [words, arrow, box, circle, still, later] = clickSteps(shapes);

	it('shows the shapes of a click first, then draws its arrows, then brings the words', () => {
		const orders = [box, arrow, words].map((step) => step?.order ?? 0);
		expect(orders).toEqual([...orders].sort((a, b) => a - b));
		expect(box).toMatchObject({ trigger: 'click', effect: 'fade' });
		expect(arrow).toMatchObject({ trigger: 'afterPrevious', effect: 'sketchIn' });
	});

	it('starts the words when their arrow is mostly drawn', () => {
		expect(words).toMatchObject({ trigger: 'withPrevious', delayMs: 490 });
	});

	it('moves shapes of the same click together', () => {
		expect(circle).toBe(box);
	});

	it('leaves a shape without a click in place from the start', () => {
		expect(still).toBeNull();
	});

	it('waits for the next click, and uses the effect that was asked for', () => {
		expect(later).toMatchObject({ trigger: 'click', effect: 'rise' });
	});
});

describe('clicksInDrawing', () => {
	it('counts each click once', () => {
		expect(clicksInDrawing(shapes)).toBe(2);
	});
});
