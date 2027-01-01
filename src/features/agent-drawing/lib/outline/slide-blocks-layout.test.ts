import { describe, expect, it } from 'vitest';
import type { OutlineSlide_Serialize, SlideTheme } from '@/bindings';
import { planSlide, type SlidePlan, slideLayout } from './slide-layout';
import type { TextRuler } from './text-ruler';

const frame = { x: 0, y: 0, width: 1600, height: 900 };
const halfAsWideAsTall: TextRuler = {
	widthOf: (text, fontSize) => (text.length * fontSize) / 2,
	wrap: (text) => [text],
};
const THEMES: SlideTheme[] = ['sketch', 'clean', 'night', 'poster'];

const planIn = (theme: SlideTheme, slide: Partial<OutlineSlide_Serialize>) =>
	planSlide({ key: 'a', title: 'Goals', ...slide }, frame, theme, halfAsWideAsTall);
const textAt = ({ texts }: SlidePlan, words: string) => texts.find(({ text }) => text === words);

const values = [
	{ label: 'Cooling', value: 40 },
	{ label: 'Lights', value: 20 },
];
const steps = [{ title: 'March', text: 'The board says yes' }, { title: 'April' }];
const sides = [{ title: 'Buy', value: '$62,000', points: ['Saves more'] }, { title: 'Rent' }];

describe('slideLayout', () => {
	it('follows the new kinds of content', () => {
		expect(slideLayout({ key: 'a', chart: { kind: 'bars', values } })).toBe('chart');
		expect(slideLayout({ key: 'a', number: { value: '3', label: 'goals' } })).toBe('number');
		expect(slideLayout({ key: 'a', compare: { sides } })).toBe('compare');
		expect(slideLayout({ key: 'a', steps })).toBe('steps');
	});
});

describe('planSlide with charts and blocks', () => {
	it('draws bars as long as their values, the highlighted one in the accent color', () => {
		const chart = { kind: 'bars' as const, values, highlight: ['Cooling'] };
		const bars = planIn('night', { chart }).shapes.flatMap(({ shape }) =>
			shape.kind === 'rectangle' ? [shape] : [],
		);
		expect(bars[0]?.width).toBeCloseTo(2 * (bars[1]?.width ?? 0));
		expect(bars.map(({ fill }) => fill)).toEqual(['#ffc145', '#4a5a82']);
	});

	it('draws a hundred squares for the parts of a whole', () => {
		const { shapes } = planIn('clean', { chart: { kind: 'parts', values } });
		const swatches = values.length;
		expect(shapes.filter(({ role }) => role === 'chart')).toHaveLength(100 + swatches);
	});

	it('names each line of a line chart where it ends', () => {
		const chart = {
			kind: 'lines' as const,
			steps: ['2025', '2026'],
			series: [
				{ label: 'Up', values: [1, 9] },
				{ label: 'Down', values: [9, 1] },
			],
		};
		const plan = planIn('sketch', { chart });
		expect(textAt(plan, 'Up')?.y).toBeLessThan(textAt(plan, 'Down')?.y ?? 0);
	});

	it('puts steps side by side, and under each other in the clean theme', () => {
		const across = planIn('poster', { steps });
		expect(textAt(across, 'April')?.y).toBe(textAt(across, 'March')?.y);
		const down = planIn('clean', { steps });
		expect(textAt(down, 'April')?.x).toBe(textAt(down, 'March')?.x);
	});

	it.each(THEMES)('keeps every block inside a %s slide', (theme) => {
		const blocks: Partial<OutlineSlide_Serialize>[] = [
			{ chart: { kind: 'bars', values } },
			{ chart: { kind: 'parts', values } },
			{ number: { value: '$18,400', label: 'paid last year', detail: 'Up 12%' } },
			{ compare: { sides, highlight: 'Buy' } },
			{ steps },
		];
		for (const block of blocks) {
			const { texts } = planIn(theme, block);
			for (const { x, y, fontSize } of texts) {
				expect(x).toBeGreaterThanOrEqual(100);
				expect(x).toBeLessThan(1500);
				expect(y + fontSize).toBeLessThanOrEqual(860);
			}
		}
	});
});
