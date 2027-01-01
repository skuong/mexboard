import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { SceneRect } from '@/features/presentation/model/deck';
import { SLIDE_WIDTH } from './design-limits';

export type Edges = { left: number; right: number; top: number; bottom: number };

export function edgesOnSlide(element: ExcalidrawElement, slideRect: SceneRect): Edges {
	const scale = SLIDE_WIDTH / slideRect.width;
	const left = (element.x - slideRect.x) * scale;
	const top = (element.y - slideRect.y) * scale;
	return {
		left,
		right: left + element.width * scale,
		top,
		bottom: top + element.height * scale,
	};
}
