import { convertToExcalidrawElements } from '@excalidraw/excalidraw';
import type { ExcalidrawElementSkeleton } from '@excalidraw/excalidraw/data/transform';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { ShapePaint, SlideShape } from '../layout/slide-shape';

const SHARP_CORNERS = null;
const DRAWN_BY_HAND = 1;
const DRAWN_WITH_A_RULER = 0;

export function shapeElement(shape: SlideShape): ExcalidrawElement {
	const skeleton = shapeSkeleton(shape);
	const [element] = convertToExcalidrawElements([skeleton]);
	return keepPlaceAtZero(element as ExcalidrawElement, skeleton);
}

function keepPlaceAtZero(
	element: ExcalidrawElement,
	{ x = element.x, y = element.y }: ExcalidrawElementSkeleton,
): ExcalidrawElement {
	return { ...element, x, y };
}

function shapeSkeleton(shape: SlideShape): ExcalidrawElementSkeleton {
	const paint = excalidrawPaint(shape);
	if (shape.kind === 'line' || shape.kind === 'arrow') {
		const [[x, y] = [0, 0]] = shape.points;
		return {
			type: shape.kind,
			x,
			y,
			points: shape.points.map(([pointX, pointY]) => [pointX - x, pointY - y]),
			roundness: shape.isCurved ? { type: 2 } : SHARP_CORNERS,
			...paint,
		} as ExcalidrawElementSkeleton;
	}
	const { x, y, width, height } = shape;
	if (shape.kind !== 'rectangle') return { type: shape.kind, x, y, width, height, ...paint };
	const { cornerRadius } = shape;
	const roundness = cornerRadius ? ({ type: 3, value: cornerRadius } as const) : SHARP_CORNERS;
	return { type: 'rectangle', x, y, width, height, roundness, ...paint };
}

function excalidrawPaint(paint: ShapePaint) {
	return {
		backgroundColor: paint.fill ?? 'transparent',
		strokeColor: paint.stroke ?? 'transparent',
		strokeWidth: paint.lineWidth ?? 1,
		fillStyle: paint.isHatched ? ('hachure' as const) : ('solid' as const),
		strokeStyle: paint.isDashed ? ('dashed' as const) : ('solid' as const),
		roughness: paint.isDrawnByHand ? DRAWN_BY_HAND : DRAWN_WITH_A_RULER,
		opacity: (paint.opacity ?? 1) * 100,
	};
}
