import type { SceneRect } from '@/features/presentation/model/deck';
import type { Picture, PictureShape } from '../../picture/read-picture';
import { placementAt, placeShape } from '../placement';

export function scaleToFit({ bounds }: Picture, room: { width: number; height: number }): number {
	const widthScale = bounds.width > 0 ? room.width / bounds.width : Number.POSITIVE_INFINITY;
	const heightScale = bounds.height > 0 ? room.height / bounds.height : Number.POSITIVE_INFINITY;
	return Math.max(0, Math.min(widthScale, heightScale));
}

export function placePicture(picture: Picture, area: SceneRect): PictureShape[] {
	const { bounds, shapes } = picture;
	const scale = scaleToFit(picture, area);
	const origin = {
		x: area.x + (area.width - bounds.width * scale) / 2 - bounds.x * scale,
		y: area.y + (area.height - bounds.height * scale) / 2 - bounds.y * scale,
	};
	const placement = placementAt(origin, scale);
	return shapes.map(({ partIds, shape, outline }) => ({
		partIds,
		shape: placeShape(shape, placement),
		outline: outline.map(([x, y]) => {
			const point = placement.point(x, y);
			return [point.x, point.y] as const;
		}),
	}));
}
