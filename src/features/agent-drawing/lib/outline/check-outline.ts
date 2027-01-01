import type {
	OutlineChart_Serialize,
	OutlineComparison_Serialize,
	OutlineSlide_Serialize,
} from '@/bindings';
import { DrawingJobFailure } from '../job-failure';
import { pictureProblem } from './check-picture';
import { shapesProblem } from './free-drawing/check-shapes';

const MOST_SIDES = 3;

export function checkOutline(slides: readonly OutlineSlide_Serialize[]) {
	const seenKeys = new Set<string>();
	for (const slide of slides) {
		const { key, chart, compare, picture } = slide;
		if (!key.trim()) throw invalid('Every outline slide needs a key.');
		if (seenKeys.has(key)) throw invalid(`Two outline slides share the key "${key}".`);
		seenKeys.add(key);
		const problem =
			(chart && chartProblem(chart)) ||
			(compare && comparisonProblem(compare)) ||
			(picture && pictureProblem(picture)) ||
			shapesProblem(slide);
		if (problem) throw invalid(`Slide "${key}": ${problem}`);
	}
}

function chartProblem(chart: OutlineChart_Serialize): string | null {
	if (chart.kind === 'lines') {
		const { steps, series } = chart;
		if (steps.length < 2) return 'a line chart needs two steps or more.';
		if (series.length === 0) return 'a line chart needs a series.';
		const uneven = series.find(({ values }) => values.length !== steps.length);
		if (!uneven) return null;
		return `"${uneven.label}" has ${uneven.values.length} values for ${steps.length} steps. Give one value for each step.`;
	}
	const numbers = chart.values.map(({ value }) => value ?? 0);
	if (numbers.length === 0) return 'the chart has no values.';
	if (numbers.some((value) => value < 0)) {
		return `a chart of ${chart.kind} can't show numbers below zero. Use lines.`;
	}
	const isEmptyWhole = chart.kind === 'parts' && numbers.every((value) => value === 0);
	return isEmptyWhole ? 'the parts add up to zero.' : null;
}

function comparisonProblem({ sides }: OutlineComparison_Serialize): string | null {
	if (sides.length >= 2 && sides.length <= MOST_SIDES) return null;
	return `compare needs 2 or ${MOST_SIDES} sides, and this one has ${sides.length}.`;
}

function invalid(message: string): DrawingJobFailure {
	return new DrawingJobFailure('invalidRequest', message);
}
