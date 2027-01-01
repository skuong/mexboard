const MOST_MARKS = 6;
const ROUND_STEPS = [1, 2, 2.5, 5, 10];

export function axisMarks(values: readonly number[]): number[] {
	const lowest = Math.min(...values);
	const highest = Math.max(...values);
	const from = lowest >= 0 && lowest < highest / 2 ? 0 : lowest;
	const step = roundStep((highest - from || Math.abs(highest) || 1) / (MOST_MARKS - 1));
	const first = Math.floor(from / step);
	const last = Math.max(Math.ceil(highest / step), first + 1);
	return Array.from({ length: last - first + 1 }, (_, index) => (first + index) * step);
}

function roundStep(smallestStep: number): number {
	const magnitude = 10 ** Math.floor(Math.log10(smallestStep));
	const multiple = ROUND_STEPS.find((candidate) => candidate * magnitude >= smallestStep) ?? 10;
	return multiple * magnitude;
}
