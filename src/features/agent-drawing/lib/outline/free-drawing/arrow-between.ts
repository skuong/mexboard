import type { SceneRect } from '@/features/presentation/model/deck';
import type { SlidePoint } from '../layout/slide-shape';
import type { BoxKind } from './shape-kinds';

export type ArrowTarget = { kind: BoxKind; area: SceneRect };
type ArrowEnds = { from?: ArrowTarget; to?: ArrowTarget; points: readonly SlidePoint[] };

const GAP_BEFORE_SHAPE = 10;
const HALVINGS = 24;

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
		from ? edgePoint(from, first, second) : first,
		...path.slice(1, -1),
		to ? edgePoint(to, last, beforeLast) : last,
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

type Stretch = readonly [start: number, end: number];

function middleOfOverlap(one: Stretch, other: Stretch): number | null {
	const [start, end] = [Math.max(one[0], other[0]), Math.min(one[1], other[1])];
	return start < end ? (start + end) / 2 : null;
}

function edgePoint(target: ArrowTarget, inside: SlidePoint, outside: SlidePoint): SlidePoint {
	let [insideShare, outsideShare] = [0, 1];
	for (let halving = 0; halving < HALVINGS; halving++) {
		const middle = (insideShare + outsideShare) / 2;
		if (isInside(target, pointBetween(inside, outside, middle))) insideShare = middle;
		else outsideShare = middle;
	}
	const length = Math.hypot(outside[0] - inside[0], outside[1] - inside[1]);
	const share = Math.min(1, insideShare + GAP_BEFORE_SHAPE / Math.max(1, length));
	return pointBetween(inside, outside, share);
}

function isInside({ kind, area }: ArrowTarget, [x, y]: SlidePoint): boolean {
	const [middleX, middleY] = middleOf(area);
	const across = Math.abs(x - middleX) / (area.width / 2);
	const down = Math.abs(y - middleY) / (area.height / 2);
	if (kind === 'ellipse') return across ** 2 + down ** 2 <= 1;
	if (kind === 'diamond') return across + down <= 1;
	return across <= 1 && down <= 1;
}

const middleOf = ({ x, y, width, height }: SceneRect): SlidePoint => [
	x + width / 2,
	y + height / 2,
];

const pointBetween = (from: SlidePoint, to: SlidePoint, share: number): SlidePoint => [
	from[0] + (to[0] - from[0]) * share,
	from[1] + (to[1] - from[1]) * share,
];
