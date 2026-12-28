import { SVGPathData } from 'svg-pathdata';
import {
	type CubicCurve,
	curveDirections,
	curvePoints,
	directionBetween,
	distanceBetween,
	type Point,
	turnBetween,
} from './bezier-points';
import { linesAndCurves } from './path-commands';

/** One pen stroke: bent all along, or made of straight pieces. A single point is a dot. */
export type Stroke = { points: Point[]; curved: boolean };

/** Lucide draws a dot as a line too short to see, with round ends. */
const DOT_LENGTH = 0.05;
const SHARP_TURN = Math.PI / 7;
const LONG_LINE = 3;

/** Cuts a path at its sharp corners, so curves stay smooth and corners stay crisp. */
export function pathStrokes(pathData: string): Stroke[] {
	const strokes: Stroke[] = [];
	let stroke: Stroke = { points: [], curved: false };
	let position: Point = [0, 0];
	let subpathStart: Point = [0, 0];
	let direction = 0;

	const startStroke = (curved = false) => {
		if (stroke.points.length > 1) strokes.push(stroke);
		stroke = { points: [position], curved };
	};
	const drawLine = (to: Point) => {
		if (distanceBetween(position, to) < DOT_LENGTH) return;
		const lineDirection = directionBetween(position, to);
		if (stroke.curved && turnBetween(direction, lineDirection) >= SHARP_TURN) startStroke();
		stroke.points.push(...linePoints(position, to));
		direction = lineDirection;
		position = to;
	};
	const drawCurve = (curve: CubicCurve) => {
		const directions = curveDirections(curve);
		const hasCorner = turnBetween(direction, directions.start) >= SHARP_TURN;
		if (stroke.points.length > 1 && hasCorner) startStroke(true);
		stroke.curved = true;
		stroke.points.push(...curvePoints(curve));
		direction = directions.end;
		position = curve[3];
	};

	for (const command of linesAndCurves(pathData)) {
		if (command.type === SVGPathData.CLOSE_PATH) {
			drawLine(subpathStart);
			continue;
		}
		const to: Point = [command.x, command.y];
		if (command.type === SVGPathData.MOVE_TO) {
			position = to;
			subpathStart = to;
			startStroke();
		} else if (command.type === SVGPathData.CURVE_TO) {
			drawCurve([position, [command.x1, command.y1], [command.x2, command.y2], to]);
		} else {
			const length = distanceBetween(position, to);
			const isDot = stroke.points.length === 1 && length > 0 && length < DOT_LENGTH;
			if (isDot) strokes.push({ points: [position], curved: false });
			else drawLine(to);
		}
	}
	startStroke();
	return strokes;
}

/** A curve through points bends its straight parts, unless they have points of their own. */
function linePoints(from: Point, to: Point): Point[] {
	if (distanceBetween(from, to) < LONG_LINE) return [to];
	const between = (t: number): Point => [
		from[0] + (to[0] - from[0]) * t,
		from[1] + (to[1] - from[1]) * t,
	];
	return [between(0.12), between(0.88), to];
}
