import type { DrawnSlide, SlideProblem } from '../drawn-slide';

export function comparisonProblems({ outline: { compare } }: DrawnSlide): SlideProblem[] {
	const pointCounts = new Set(compare?.sides.map(({ points = [] }) => points.length));
	if (pointCounts.size <= 1) return [];
	return [
		{
			rule: 'unevenSides',
			advice:
				'The sides have different numbers of points. Compare the same things, in the same order, on every side.',
		},
	];
}
