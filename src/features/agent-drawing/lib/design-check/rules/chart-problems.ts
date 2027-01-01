import { MOST_IN_A_CHART } from '../design-limits';
import type { DrawnSlide, SlideProblem } from '../drawn-slide';

export function chartProblems({ outline: { chart } }: DrawnSlide): SlideProblem[] {
	if (!chart) return [];
	const { kind, highlight = [] } = chart;
	const labels = (kind === 'lines' ? chart.series : chart.values).map(({ label }) => label);
	const problems: SlideProblem[] = [];
	const most = MOST_IN_A_CHART[kind];
	if (labels.length > most) {
		problems.push({
			rule: 'crowdedChart',
			advice: `The chart has ${labels.length} ${kind}. Keep the ${most} that matter, or add the small ones up.`,
		});
	}
	if (labels.length > 1 && !highlight.some((label) => labels.includes(label))) {
		problems.push({
			rule: 'chartWithoutHighlight',
			advice: `Nothing in the chart stands out. Name what proves the title in highlight, such as "${labels[0]}".`,
		});
	}
	return problems;
}
