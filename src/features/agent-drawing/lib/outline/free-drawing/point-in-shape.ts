import type { SceneRect } from '@/features/presentation/model/deck';
import type { SlidePoint } from '../layout/slide-shape';

export function isPointInShape(kind: string, area: SceneRect, [x, y]: SlidePoint): boolean {
	const halfWidth = area.width / 2;
	const halfHeight = area.height / 2;
	const shareOfHalfWidth = Math.abs(x - area.x - halfWidth) / halfWidth;
	const shareOfHalfHeight = Math.abs(y - area.y - halfHeight) / halfHeight;
	if (kind === 'ellipse') return shareOfHalfWidth ** 2 + shareOfHalfHeight ** 2 <= 1;
	if (kind === 'diamond') return shareOfHalfWidth + shareOfHalfHeight <= 1;
	return shareOfHalfWidth <= 1 && shareOfHalfHeight <= 1;
}
