import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import type { SceneRect } from '@/features/presentation/model/deck';

export type DrawnIcon = { elements: ExcalidrawElement[]; files: BinaryFiles };

/** An icon that is loaded and ready to be drawn, in the middle of any area. */
export type SlideIcon = { drawIn: (area: SceneRect) => DrawnIcon };

/** Why an icon can't be used, in words for the agent that named it. */
export type IconProblem = { problem: string; hint?: string };

export function listClosest(names: readonly string[]): string {
	return names.length > 0 ? ` The closest are ${names.join(', ')}.` : '';
}

export function centeredIn(area: SceneRect, width: number, height: number): SceneRect {
	const scale = Math.min(area.width / width, area.height / height);
	const [fittedWidth, fittedHeight] = [width * scale, height * scale];
	return {
		x: area.x + (area.width - fittedWidth) / 2,
		y: area.y + (area.height - fittedHeight) / 2,
		width: fittedWidth,
		height: fittedHeight,
	};
}
