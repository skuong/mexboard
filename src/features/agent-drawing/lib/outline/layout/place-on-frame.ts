import type { SceneRect } from '@/features/presentation/model/deck';
import type { PlacedParts } from './placed-parts';
import type { SlideShape } from './slide-shape';

export const SLIDE_WIDTH = 1600;

export type FramePlacement = {
	scale: number;
	slideArea: SceneRect;
	rect: (rect: SceneRect) => SceneRect;
	point: (x: number, y: number) => { x: number; y: number };
};

export function placementOn(frame: SceneRect): FramePlacement {
	const scale = frame.width / SLIDE_WIDTH;
	const point = (x: number, y: number) => ({ x: frame.x + x * scale, y: frame.y + y * scale });
	return {
		scale,
		slideArea: { x: 0, y: 0, width: SLIDE_WIDTH, height: frame.height / scale },
		point,
		rect: ({ x, y, width, height }) => ({
			...point(x, y),
			width: width * scale,
			height: height * scale,
		}),
	};
}

export function placeOnFrame(parts: PlacedParts, placement: FramePlacement): PlacedParts {
	return {
		texts: parts.texts.map((text) => ({
			...text,
			...placement.point(text.x, text.y),
			fontSize: text.fontSize * placement.scale,
			centerIn: text.centerIn && placement.rect(text.centerIn),
			...(text.rightEdge !== undefined && { rightEdge: placement.point(text.rightEdge, 0).x }),
		})),
		icons: parts.icons.map((icon) => ({ ...icon, area: placement.rect(icon.area) })),
		shapes: parts.shapes.map((placed) => ({
			...placed,
			shape: placeShape(placed.shape, placement),
		})),
	};
}

function placeShape(shape: SlideShape, { scale, point, rect }: FramePlacement): SlideShape {
	const lineWidth = shape.lineWidth && shape.lineWidth * scale;
	if (shape.kind === 'line') {
		const points = shape.points.map(([pointX, pointY]) => {
			const { x, y } = point(pointX, pointY);
			return [x, y] as const;
		});
		return { ...shape, lineWidth, points };
	}
	if (shape.kind === 'ellipse') return { ...shape, lineWidth, ...rect(shape) };
	const cornerRadius = shape.cornerRadius && shape.cornerRadius * scale;
	return { ...shape, lineWidth, cornerRadius, ...rect(shape) };
}
