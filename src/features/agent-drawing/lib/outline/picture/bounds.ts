import type { SceneRect } from '@/features/presentation/model/deck';
import type { SlidePoint } from '../layout/slide-shape';

export type Bounds = SceneRect;

export function boundsOf(points: readonly SlidePoint[]): Bounds {
	const xs = points.map(([x]) => x);
	const ys = points.map(([, y]) => y);
	const [x, y] = [Math.min(...xs), Math.min(...ys)];
	return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}
