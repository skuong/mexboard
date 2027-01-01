import { boundsOf } from '../../picture/bounds';
import type { PictureShape } from '../../picture/read-picture';
import type { SlidePoint } from '../slide-shape';
import { crossingsAt, isInside } from './point-in-shape';

export type Side = 'left' | 'right';

const HEIGHTS_TO_TRY = [0.5, 0.38, 0.62, 0.25, 0.75, 0.12, 0.88];
const DEEPEST_INSET = 26;
const INSET_SHARE = 0.3;

export function tipOnPart(part: string, side: Side, shapes: readonly PictureShape[]): SlidePoint {
	const ownShapes = shapes.filter(({ partIds }) => partIds.includes(part));
	const bounds = boundsOf(ownShapes.flatMap(({ outline }) => outline));
	const tips = HEIGHTS_TO_TRY.flatMap((share) =>
		tipAtHeight(ownShapes, bounds.y + bounds.height * share, side),
	);
	const visibleTip = tips.find((tip) => !isCovered(tip, part, shapes));
	return visibleTip ?? tips[0] ?? ownShapes[0]?.outline[0] ?? [bounds.x, bounds.y];
}

function tipAtHeight(shapes: readonly PictureShape[], y: number, side: Side): SlidePoint[] {
	const stretches = shapes.flatMap(({ shape, outline }) =>
		shape.fill ? inPairs(crossingsAt(outline, y)) : openCrossings(outline, y),
	);
	const nearest = stretches.sort(([left, right], [otherLeft, otherRight]) =>
		side === 'left' ? left - otherLeft : otherRight - right,
	)[0];
	if (!nearest) return [];
	const [left, right] = nearest;
	const inset = Math.min(DEEPEST_INSET, (right - left) * INSET_SHARE);
	return [[side === 'left' ? left + inset : right - inset, y]];
}

type Stretch = [left: number, right: number];

function inPairs(crossings: readonly number[]): Stretch[] {
	return crossings.flatMap((left, index): Stretch[] => {
		const right = crossings[index + 1];
		return index % 2 === 0 && right !== undefined ? [[left, right]] : [];
	});
}

function openCrossings(outline: readonly SlidePoint[], y: number): Stretch[] {
	return crossingsAt(outline, y).map((x) => [x, x]);
}

function isCovered(tip: SlidePoint, part: string, shapes: readonly PictureShape[]): boolean {
	const shapeOnTop = shapes.filter((shape) => isInside(shape, tip)).at(-1);
	return shapeOnTop !== undefined && !shapeOnTop.partIds.includes(part);
}
