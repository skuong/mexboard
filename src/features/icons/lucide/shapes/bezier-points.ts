export type Point = [x: number, y: number];
export type CubicCurve = [from: Point, control1: Point, control2: Point, to: Point];

const TURN_PER_POINT = Math.PI / 5;
const LONG_CURVE = 2.5;
const MOST_POINTS = 6;

export function directionBetween(from: Point, to: Point): number {
	return Math.atan2(to[1] - from[1], to[0] - from[0]);
}

export function turnBetween(before: number, after: number): number {
	return Math.abs(Math.atan2(Math.sin(after - before), Math.cos(after - before)));
}

export function distanceBetween(from: Point, to: Point): number {
	return Math.hypot(to[0] - from[0], to[1] - from[1]);
}

/** Points along the curve after its start, more of them where it bends more. */
export function curvePoints(curve: CubicCurve): Point[] {
	const [from, control1, control2, to] = curve;
	const { start, end } = curveDirections(curve);
	const middle = directionToFirstDistinct(control1, [control2, to]);
	const turn = turnBetween(start, middle) + turnBetween(middle, end);
	const extraPoint = distanceBetween(from, to) > LONG_CURVE ? 1 : 0;
	const count = Math.min(MOST_POINTS, Math.max(1, Math.ceil(turn / TURN_PER_POINT) + extraPoint));
	return Array.from({ length: count }, (_, index) => pointOnCurve(curve, (index + 1) / count));
}

export function curveDirections([from, control1, control2, to]: CubicCurve) {
	return {
		start: directionToFirstDistinct(from, [control1, control2, to]),
		end: directionToFirstDistinct(to, [control2, control1, from]) + Math.PI,
	};
}

function pointOnCurve([from, control1, control2, to]: CubicCurve, t: number): Point {
	const rest = 1 - t;
	const along = (axis: 0 | 1) =>
		rest ** 3 * from[axis] +
		3 * rest ** 2 * t * control1[axis] +
		3 * rest * t ** 2 * control2[axis] +
		t ** 3 * to[axis];
	return [along(0), along(1)];
}

function directionToFirstDistinct(from: Point, targets: Point[]): number {
	const target = targets.find((candidate) => distanceBetween(from, candidate) > 1e-3) ?? from;
	return directionBetween(from, target);
}
