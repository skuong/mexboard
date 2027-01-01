import { describe, expect, it } from 'vitest';
import { planSlide, slideLayout } from './slide-layout';
import type { TextRuler } from './text-ruler';

const frame = { x: 0, y: 0, width: 1600, height: 900 };
const keepOnOneLine: TextRuler = {
	widthOf: (text, fontSize) => text.length * fontSize,
	wrap: (text) => [text],
};

describe('planSlide with icons', () => {
	it('puts the title beside its icon', () => {
		const slide = { key: 'a', title: 'Goals', icon: 'lucide:flag', bullets: ['One'] };
		const { icons, texts } = planSlide(slide, frame, 'sketch', keepOnOneLine);
		const [icon] = icons;
		expect(icon).toMatchObject({ icon: 'lucide:flag', area: { x: 100, y: 80 } });
		expect(texts[0]?.x).toBeGreaterThan(100 + (icon?.area.width ?? 0));
	});

	it('gives a bullet an icon in place of its dot, and lines up the words', () => {
		const withIcon = { icon: 'lucide:zap', text: 'Fast' };
		const slide = { key: 'a', title: 'Goals', bullets: [withIcon, 'Plain'] };
		const { icons, texts } = planSlide(slide, frame, 'sketch', keepOnOneLine);
		const [first, second] = texts.filter(({ role }) => role === 'bullet');
		expect(first).toMatchObject({ text: 'Fast', item: 0 });
		expect(second).toMatchObject({ text: '• Plain', item: 1 });
		expect(second?.x).toBeLessThan(first?.x ?? 0);
		expect(icons).toMatchObject([{ icon: 'lucide:zap', item: 0 }]);
	});
});

describe('planSlide with cards', () => {
	const cards = (count: number) =>
		Array.from({ length: count }, (_, index) => ({
			icon: 'lucide:zap',
			title: `Card ${index}`,
			text: 'A few words',
		}));
	const titlesOf = (count: number) =>
		planSlide(
			{ key: 'a', title: 'Plan', cards: cards(count) },
			frame,
			'sketch',
			keepOnOneLine,
		).texts.filter(({ role }) => role === 'cardTitle');

	it('is the layout when the slide has cards', () => {
		expect(slideLayout({ key: 'a', cards: cards(2) })).toBe('cards');
	});

	it('uses one row for up to four cards and two for more', () => {
		expect(new Set(titlesOf(4).map(({ y }) => y)).size).toBe(1);
		expect(new Set(titlesOf(5).map(({ y }) => y)).size).toBe(2);
	});

	it('stays inside the slide with eight cards', () => {
		const slide = { key: 'a', title: 'Plan', cards: cards(8) };
		const { texts, icons } = planSlide(slide, frame, 'sketch', keepOnOneLine);
		const bottoms = [
			...texts.map(({ y, fontSize }) => y + fontSize * 1.25),
			...icons.map(({ area }) => area.y + area.height),
		];
		expect(Math.max(...bottoms)).toBeLessThanOrEqual(900 - 80);
	});
});
