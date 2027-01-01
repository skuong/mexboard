import type { SceneRect } from '@/features/presentation/model/deck';
import type { SlideShape } from './slide-shape';

export type Placement = {
	scale: number;
	rect: (rect: SceneRect) => SceneRect;
	point: (x: number, y: number) => { x: number; y: number };
};

export function placementAt(origin: { x: number; y: number }, scale: number): Placement {
	const point = (x: number, y: number) => ({ x: origin.x + x * scale, y: origin.y + y * scale });
	return {
		scale,
		point,
		rect: ({ x, y, width, height }) => ({
			...point(x, y),
			width: width * scale,
			height: height * scale,
		}),
	};
}

export function placeShape(shape: SlideShape, { scale, point, rect }: Placement): SlideShape {
	const lineWidth = shape.lineWidth && shape.lineWidth * scale;
	if (shape.kind === 'line' || shape.kind === 'arrow') {
		const points = shape.points.map(([pointX, pointY]) => {
			const { x, y } = point(pointX, pointY);
			return [x, y] as const;
		});
		return { ...shape, lineWidth, points };
	}
	if (shape.kind !== 'rectangle') return { ...shape, lineWidth, ...rect(shape) };
	const cornerRadius = shape.cornerRadius && shape.cornerRadius * scale;
	return { ...shape, lineWidth, cornerRadius, ...rect(shape) };
}
