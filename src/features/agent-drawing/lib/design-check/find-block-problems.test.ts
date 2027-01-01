import { describe, expect, it } from 'vitest';
import type { DesignRule, OutlineSlide_Serialize } from '@/bindings';
import { findDesignProblems } from './find-design-problems';
import { drawSlide } from './testing/drawn-slide-fixtures';

const rulesBrokenBy = (content: Partial<OutlineSlide_Serialize>): DesignRule[] => {
	const slide = { key: 'a', title: 'Cooling costs the most', notes: 'Sample numbers.', ...content };
	return findDesignProblems(drawSlide(slide), [slide]).map(({ rule }) => rule);
};

const valuesFor = (count: number) =>
	Array.from({ length: count }, (_, index) => ({ label: `Use ${index}`, value: index + 1 }));

describe('checking charts', () => {
	it('finds nothing wrong with a small chart that shows its point', () => {
		const chart = { kind: 'bars', values: valuesFor(5), highlight: ['Use 4'] } as const;
		expect(rulesBrokenBy({ chart: { ...chart, highlight: ['Use 4'] } })).toEqual([]);
	});

	it('reports a chart with too much in it, and one where nothing stands out', () => {
		const crowded = { kind: 'bars' as const, values: valuesFor(8), highlight: ['Use 1'] };
		const flat = { kind: 'parts' as const, values: valuesFor(3) };
		expect(rulesBrokenBy({ chart: crowded })).toEqual(['crowdedChart']);
		expect(rulesBrokenBy({ chart: flat })).toEqual(['chartWithoutHighlight']);
	});

	it('wants the source of the numbers in the notes', () => {
		const chart = { kind: 'bars' as const, values: valuesFor(2), highlight: ['Use 1'] };
		expect(rulesBrokenBy({ chart, notes: 'Cooling is the highest.' })).toEqual(['unsourcedFigure']);
	});
});

describe('checking other blocks', () => {
	it('compares the same number of points on every side', () => {
		const sides = [
			{ title: 'Buy', points: ['Cheaper later'] },
			{ title: 'Rent', points: ['Cheaper now', 'No repairs'] },
		];
		expect(rulesBrokenBy({ compare: { sides } })).toEqual(['unevenSides']);
	});

	it('reports more than six steps, and more than four of them by click', () => {
		const stepsFor = (count: number) =>
			Array.from({ length: count }, (_, index) => ({ title: `Step ${index}` }));
		expect(rulesBrokenBy({ steps: stepsFor(7) })).toEqual(['tooManySteps']);
		expect(rulesBrokenBy({ steps: stepsFor(5), build: 'eachBullet' })).toEqual(['tooManyClicks']);
	});

	it('says which content a slide leaves out', () => {
		const number = { value: '3 in 4', label: 'people agree' };
		expect(rulesBrokenBy({ number, bullets: ['A point'] })).toEqual(['hiddenContent']);
	});

	it('reports more than six labels on a picture', () => {
		const labels = Array.from({ length: 7 }, (_, index) => ({ part: `p${index}`, text: 'Part' }));
		expect(rulesBrokenBy({ picture: { drawing: '<svg/>', labels } })).toEqual(['crowdedPicture']);
	});

	it('knows that a title slide shows its picture', () => {
		const picture = { drawing: '<svg/>', labels: [] };
		expect(rulesBrokenBy({ layout: 'title', picture })).toEqual([]);
		expect(rulesBrokenBy({ layout: 'bullets', bullets: ['A'], picture })).toContain(
			'hiddenContent',
		);
	});
});
