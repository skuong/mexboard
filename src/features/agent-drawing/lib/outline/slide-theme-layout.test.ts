import { describe, expect, it } from 'vitest';
import type { SlideTheme } from '@/bindings';
import { planSlide } from './slide-layout';
import type { TextRuler } from './text-ruler';

const frame = { x: 0, y: 0, width: 1600, height: 900 };
const keepOnOneLine: TextRuler = {
	widthOf: (text, fontSize) => text.length * fontSize,
	wrap: (text) => [text],
};
const slide = { key: 'a', title: 'Sync ships first', bullets: ['Phone'] };
const planIn = (theme: SlideTheme, more = {}) =>
	planSlide({ ...slide, ...more }, frame, theme, keepOnOneLine);

describe('planSlide in a theme', () => {
	it('puts the title beside the bullets in the clean theme, and above cards', () => {
		const beside = planIn('clean').texts;
		expect(beside.find(({ role }) => role === 'bullet')?.x).toBe(550);
		const above = planIn('clean', { cards: [{ title: 'Phone' }] }).texts;
		const [title, card] = above;
		expect(card?.y).toBeGreaterThan(title?.y ?? 0);
		expect(card?.centerIn?.x).toBe(100);
	});

	it('writes poster titles in capitals and remembers the words', () => {
		const [title] = planIn('poster').texts;
		expect(title).toMatchObject({
			text: 'SYNC SHIPS FIRST',
			wordsBeforeCapitals: 'Sync ships first',
			font: 'display',
		});
	});

	it('draws the color band of a poster behind the title', () => {
		const [band] = planIn('poster').shapes;
		const [title] = planIn('poster').texts;
		expect(band?.shape).toMatchObject({ kind: 'rectangle', x: 0, y: 0, width: 1600 });
		const bandHeight = band && 'height' in band.shape ? band.shape.height : 0;
		expect(bandHeight).toBeGreaterThan((title?.y ?? 0) + (title?.fontSize ?? 0));
	});

	it('adds nothing but text to a sketch', () => {
		expect(planIn('sketch').shapes).toEqual([]);
	});

	it('uses light words on the dark night theme', () => {
		expect(new Set(planIn('night').texts.map(({ color }) => color))).toEqual(new Set(['#f3f1ea']));
	});
});
