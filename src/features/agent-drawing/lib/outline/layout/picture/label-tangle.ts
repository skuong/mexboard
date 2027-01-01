import type { SlidePoint } from '../slide-shape';
import type { LabeledArrangement, PlacedLabel } from './arrange-labels';
import { isInside } from './point-in-shape';

const COST = { crossedLines: 10, overOtherParts: 3, lineLength: 1, lostSize: 1.5, uneven: 0.05 };
const POINTS_ON_A_LINE = 12;

export function labelTangle(
	arrangement: LabeledArrangement,
	{ widestPicture }: { widestPicture: number },
): number {
	const { labels, pictureWidth } = arrangement;
	const crossedLines = labels.flatMap((label, index) =>
		labels.slice(index + 1).filter((other) => doCross(label, other)),
	).length;
	const sumOf = (cost: (label: PlacedLabel) => number) =>
		labels.reduce((sum, label) => sum + cost(label), 0);
	const onTheLeft = labels.filter(({ side }) => side === 'left').length;
	return (
		COST.crossedLines * crossedLines +
		COST.overOtherParts * sumOf((label) => shareOverOtherParts(label, arrangement)) +
		COST.lineLength * sumOf((label) => lineLength(label) / widestPicture) +
		COST.lostSize * (1 - pictureWidth / widestPicture) +
		COST.uneven * Math.abs(labels.length - 2 * onTheLeft)
	);
}

function lineLength({ tip, lineEnd }: PlacedLabel): number {
	return Math.hypot(lineEnd[0] - tip[0], lineEnd[1] - tip[1]);
}

function shareOverOtherParts(
	{ part, tip, lineEnd }: PlacedLabel,
	{ shapes, labels }: LabeledArrangement,
): number {
	const otherParts = labels.map((label) => label.part).filter((other) => other !== part);
	const otherShapes = shapes.filter(
		(shape) =>
			shape.partIds.some((id) => otherParts.includes(id)) &&
			!shape.partIds.includes(part) &&
			!isInside(shape, tip),
	);
	const isOverOtherPart = (point: SlidePoint) =>
		otherShapes.some((shape) => isInside(shape, point));
	const points = Array.from({ length: POINTS_ON_A_LINE }, (_, index): SlidePoint => {
		const along = (index + 0.5) / POINTS_ON_A_LINE;
		const between = (axis: 0 | 1) => tip[axis] + (lineEnd[axis] - tip[axis]) * along;
		return [between(0), between(1)];
	});
	return points.filter(isOverOtherPart).length / POINTS_ON_A_LINE;
}

function doCross(one: PlacedLabel, other: PlacedLabel): boolean {
	const turn = ([ax, ay]: SlidePoint, [bx, by]: SlidePoint, [cx, cy]: SlidePoint) =>
		Math.sign((bx - ax) * (cy - ay) - (by - ay) * (cx - ax));
	return (
		turn(one.tip, one.lineEnd, other.tip) !== turn(one.tip, one.lineEnd, other.lineEnd) &&
		turn(other.tip, other.lineEnd, one.tip) !== turn(other.tip, other.lineEnd, one.lineEnd)
	);
}
