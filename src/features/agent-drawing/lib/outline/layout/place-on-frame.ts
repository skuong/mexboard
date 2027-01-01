import type { SceneRect } from '@/features/presentation/model/deck';
import type { PlacedParts } from './placed-parts';
import { type Placement, placementAt, placeShape } from './placement';

export const SLIDE_WIDTH = 1600;

export type FramePlacement = Placement & { slideArea: SceneRect };

export function placementOn(frame: SceneRect): FramePlacement {
	const scale = frame.width / SLIDE_WIDTH;
	return {
		...placementAt(frame, scale),
		slideArea: { x: 0, y: 0, width: SLIDE_WIDTH, height: frame.height / scale },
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
