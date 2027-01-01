import { describe, expect, it } from 'vitest';
import { planSlide, slideLayout } from './slide-layout';
import type { TextRuler } from './text-ruler';

const frame = { x: 0, y: 0, width: 1600, height: 900 };
const wrapEveryTenCharacters: TextRuler = {
	widthOf: (text, fontSize) => text.length * fontSize,
	wrap: (text) => text.match(/.{1,10}(\s|$)/g)?.map((line) => line.trim()) ?? [],
};

describe('slideLayout', () => {
	it('follows the content when no layout is given', () => {
		expect(slideLayout({ key: 'a', diagram: 'flowchart LR' })).toBe('diagram');
		expect(slideLayout({ key: 'a', bullets: ['One'] })).toBe('bullets');
		expect(slideLayout({ key: 'a', title: 'Hello' })).toBe('title');
		expect(slideLayout({ key: 'a', layout: 'section', bullets: ['One'] })).toBe('section');
	});
});

describe('planSlide', () => {
	it('centers a title slide and puts the subtitle under the title', () => {
		const plan = planSlide(
			{ key: 'a', title: 'Hello', subtitle: 'World' },
			frame,
			'sketch',
			wrapEveryTenCharacters,
		);
		const [title, subtitle] = plan.texts;
		expect(title?.centerIn).toEqual(frame);
		expect(subtitle?.role).toBe('subtitle');
		expect(subtitle?.y).toBeGreaterThan(title?.y ?? 0);
		expect(plan.diagramArea).toBeNull();
	});

	it('marks each bullet and indents the lines it wraps onto', () => {
		const plan = planSlide(
			{ key: 'a', title: 'Goals', bullets: ['ship the new thing', 'rest'] },
			frame,
			'sketch',
			wrapEveryTenCharacters,
		);
		const bullets = plan.texts.filter((text) => text.role === 'bullet');
		expect(bullets.map((bullet) => bullet.text)).toEqual(['• ship the\n   new thing', '• rest']);
		expect(bullets[1]?.y).toBeGreaterThan(bullets[0]?.y ?? 0);
	});

	it('shrinks the bullets until they fit the slide', () => {
		const many = Array.from({ length: 10 }, (_, index) => `Point ${index}`);
		const plan = planSlide(
			{ key: 'a', title: 'Goals', bullets: many },
			frame,
			'sketch',
			wrapEveryTenCharacters,
		);
		const bullets = plan.texts.filter((text) => text.role === 'bullet');
		expect(bullets[0]?.fontSize).toBeLessThan(40);
		const last = bullets[bullets.length - 1];
		expect((last?.y ?? 0) + (last?.fontSize ?? 0) * 1.25).toBeLessThanOrEqual(900 - 80);
	});

	it('leaves the space under the title for a diagram', () => {
		const plan = planSlide(
			{ key: 'a', title: 'Flow', diagram: 'flowchart LR' },
			frame,
			'sketch',
			wrapEveryTenCharacters,
		);
		expect(plan.texts).toHaveLength(1);
		expect(plan.diagramArea).toMatchObject({ x: 100, width: 1400 });
		expect(plan.diagramArea?.y).toBeGreaterThan(plan.texts[0]?.y ?? 0);
	});

	it('scales with a frame of another size', () => {
		const small = { x: 0, y: 0, width: 800, height: 450 };
		const plan = planSlide(
			{ key: 'a', title: 'Flow', diagram: 'flowchart LR' },
			small,
			'sketch',
			wrapEveryTenCharacters,
		);
		expect(plan.texts[0]?.fontSize).toBe(32);
	});
});
