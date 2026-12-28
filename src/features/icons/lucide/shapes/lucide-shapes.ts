import type { ExcalidrawElementSkeleton } from '@excalidraw/excalidraw/data/transform';
import type { Point } from './bezier-points';
import { outlinePath, roundedRectanglePath } from './outline-path';
import { pathStrokes, type Stroke } from './path-strokes';
import type { SvgShape } from './svg-shapes';

export type IconInk = { strokeColor: string; strokeWidth: number };
export type IconSquare = { x: number; y: number; size: number };

/** Lucide draws every icon on a 24 x 24 grid. */
const GRID_SIZE = 24;
const LARGEST_DOT_RADIUS = 0.6;
/** So small that the outline alone fills it. */
const DOT_SIZE_IN_STROKES = 0.6;
/** Excalidraw rounds a corner by at most a quarter of the shape's shorter side. */
const MOST_ROUNDED = 0.25;

/** Redraws the shapes of a Lucide icon as Excalidraw lines, ellipses and rectangles. */
export function lucideShapes(
	shapes: readonly SvgShape[],
	square: IconSquare,
	ink: IconInk,
): ExcalidrawElementSkeleton[] {
	const unit = square.size / GRID_SIZE;
	const place = ([x, y]: Point): Point => [square.x + x * unit, square.y + y * unit];
	const drawStroke = (stroke: Stroke) =>
		stroke.points.length === 1
			? dot(stroke.points[0] as Point, ink, place)
			: line(stroke, ink, place);

	return shapes.flatMap(({ tag, attributes }): ExcalidrawElementSkeleton[] => {
		const read = (name: string) => Number(attributes[name] ?? 0);
		if (tag === 'circle' || tag === 'ellipse') {
			const radiusX = read(tag === 'circle' ? 'r' : 'rx');
			const radiusY = read(tag === 'circle' ? 'r' : 'ry');
			if (radiusX <= LARGEST_DOT_RADIUS) return [dot([read('cx'), read('cy')], ink, place)];
			const [x, y] = place([read('cx') - radiusX, read('cy') - radiusY]);
			const size = { width: 2 * radiusX * unit, height: 2 * radiusY * unit };
			return [{ type: 'ellipse', x, y, ...size, ...ink, ...fill(attributes, ink) }];
		}
		if (tag === 'rect') {
			const [width, height] = [read('width'), read('height')];
			const radius = read('rx') || read('ry');
			if (radius / Math.min(width, height) > MOST_ROUNDED) {
				const outline = roundedRectanglePath(read('x'), read('y'), width, height, radius);
				return pathStrokes(outline).map(drawStroke);
			}
			const [x, y] = place([read('x'), read('y')]);
			const size = { width: width * unit, height: height * unit };
			const roundness = radius ? ({ type: 3, value: radius * unit } as const) : null;
			return [{ type: 'rectangle', x, y, ...size, roundness, ...ink }];
		}
		return pathStrokes(outlinePath(tag, attributes)).map(drawStroke);
	});
}

function fill(attributes: SvgShape['attributes'], ink: IconInk) {
	if (attributes.fill !== 'currentColor') return {};
	return { backgroundColor: ink.strokeColor, fillStyle: 'solid' } as const;
}

function dot(
	center: Point,
	ink: IconInk,
	place: (point: Point) => Point,
): ExcalidrawElementSkeleton {
	const [x, y] = place(center);
	const size = ink.strokeWidth * DOT_SIZE_IN_STROKES;
	return { type: 'ellipse', x: x - size / 2, y: y - size / 2, width: size, height: size, ...ink };
}

function line(
	{ points, curved }: Stroke,
	ink: IconInk,
	place: (point: Point) => Point,
): ExcalidrawElementSkeleton {
	const placed = (curved ? points : withoutPointsOnTheWay(points)).map(place);
	const [x, y] = placed[0] as Point;
	return {
		type: 'line',
		x,
		y,
		points: placed.map(([pointX, pointY]) => [pointX - x, pointY - y]),
		roundness: curved ? { type: 2 } : null,
		...ink,
	} as ExcalidrawElementSkeleton;
}

function withoutPointsOnTheWay(points: Point[]): Point[] {
	return points.filter((point, index) => {
		const [before, after] = [points[index - 1], points[index + 1]];
		if (!before || !after) return true;
		const bend =
			(point[0] - before[0]) * (after[1] - before[1]) -
			(point[1] - before[1]) * (after[0] - before[0]);
		return Math.abs(bend) > 0.02;
	});
}
