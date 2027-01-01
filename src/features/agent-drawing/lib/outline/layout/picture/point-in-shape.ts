import type { PictureShape } from '../../picture/read-picture';
import type { SlidePoint } from '../slide-shape';

export function isInside({ shape, outline }: PictureShape, [x, y]: SlidePoint): boolean {
	if (!shape.fill) return false;
	return crossingsAt(outline, y).filter((crossing) => crossing < x).length % 2 === 1;
}

export function crossingsAt(outline: readonly SlidePoint[], y: number): number[] {
	const crossings = outline.flatMap(([x1, y1], index) => {
		const [x2, y2] = outline[(index + 1) % outline.length] ?? [x1, y1];
		if (y1 > y === y2 > y) return [];
		return x1 + ((y - y1) / (y2 - y1)) * (x2 - x1);
	});
	return crossings.sort((a, b) => a - b);
}
