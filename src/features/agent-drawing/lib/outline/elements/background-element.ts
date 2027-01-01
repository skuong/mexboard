import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { SceneRect } from '@/features/presentation/model/deck';
import { withMorphKey } from '@/features/presentation/model/morph-key';
import type { ThemeStyle } from '../theme/slide-themes';
import { shapeElement } from './shape-element';

const SAME_ON_EVERY_SLIDE = 'mexboard-slide-background';

export function backgroundElements(
	frame: SceneRect,
	{ background }: ThemeStyle,
): ExcalidrawElement[] {
	if (!background) return [];
	const { x, y, width, height } = frame;
	const element = shapeElement({ kind: 'rectangle', x, y, width, height, fill: background });
	return [{ ...element, locked: true, customData: withMorphKey(element, SAME_ON_EVERY_SLIDE) }];
}
