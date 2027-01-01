import type { SceneRect } from '@/features/presentation/model/deck';
import type { SlidePoint } from '../layout/slide-shape';
import { isPointInShape } from './point-in-shape';
import type { BoxKind } from './shape-kinds';

export type ArrowTarget = { kind: BoxKind; area: SceneRect };
type ArrowEnds = { from?: ArrowTarget; to?: ArrowTarget; points: readonly SlidePoint[] };

export const GAP_BEFORE_SHAPE = 10;
const SEARCH_STEPS = 24;

export function arrowPoints({ from, to, points }: ArrowEnds): SlidePoint[] {
	const [startInside, endInside] =
		from && to && points.length === 0 ? facingPoints(from.area, to.area) : [];
	const start = from && (startInside ?? middleOf(from.area));
	const end = to && (endInside ?? middleOf(to.area));
	const path = [start, ...points, end].flatMap((point) => (point ? [point] : []));
	const [first, second] = path;
	const [beforeLast, last] = path.slice(-2);
	if (!first || !second || !beforeLast || !last) return path;
	return [
		from ? pointAtEdge(from, first, second) : first,
		...path.slice(1, -1),
		to ? pointAtEdge(to, last, beforeLast) : last,
	];
}

function facingPoints(from: SceneRect, to: SceneRect): [SlidePoint, SlidePoint] {
	const [fromMiddle, toMiddle] = [middleOf(from), middleOf(to)];
	const sharedY = middleOfOverlap([from.y, from.y + from.height], [to.y, to.y + to.height]);
	const sharedX = middleOfOverlap([from.x, from.x + from.width], [to.x, to.x + to.width]);
	if (sharedY !== null && sharedX === null) {
		return [
			[fromMiddle[0], sharedY],
			[toMiddle[0], sharedY],
		];
	}
	if (sharedX !== null && sharedY === null) {
		return [
			[sharedX, fromMiddle[1]],
			[sharedX, toMiddle[1]],
		];
	}
	return [fromMiddle, toMiddle];
}

type Side = readonly [start: number, end: number];

function middleOfOverlap(firstSide: Side, secondSide: Side): number | null {
	const start = Math.max(firstSide[0], secondSide[0]);
	const end = Math.min(firstSide[1], secondSide[1]);
	return start < end ? (start + end) / 2 : null;
}

function pointAtEdge(target: ArrowTarget, inside: SlidePoint, outside: SlidePoint): SlidePoint {
	let [insideShare, outsideShare] = [0, 1];
	for (let searchStep = 0; searchStep < SEARCH_STEPS; searchStep++) {
		const middle = (insideShare + outsideShare) / 2;
		if (isPointInShape(target.kind, target.area, pointBetween(inside, outside, middle)))
			insideShare = middle;
		else outsideShare = middle;
	}
	const length = Math.hypot(outside[0] - inside[0], outside[1] - inside[1]);
	const share = Math.min(1, insideShare + GAP_BEFORE_SHAPE / Math.max(1, length));
	return pointBetween(inside, outside, share);
}

const middleOf = ({ x, y, width, height }: SceneRect): SlidePoint => [
	x + width / 2,
	y + height / 2,
];

const pointBetween = (from: SlidePoint, to: SlidePoint, share: number): SlidePoint => [
	from[0] + (to[0] - from[0]) * share,
	from[1] + (to[1] - from[1]) * share,
];
