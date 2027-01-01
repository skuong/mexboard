import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import type { DrawnShape_Serialize } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import type { SlideIcons } from '../../icons/load-slide-icons';
import { shapeElement } from '../elements/shape-element';
import { type Placement, placeShape } from '../layout/placement';
import type { ThemeStyle } from '../theme/slide-themes';
import { themeColor } from '../theme/theme-color';
import { freeTextElement, textInsideBox } from './free-text-element';
import type { FreeItem } from './plan-free-drawing';

export type DrawnItem = { elements: ExcalidrawElement[]; files: BinaryFiles };

const ONE_COLOR_ICON = 'lucide:';

export function drawItem(
	{ source, shapes, text, iconArea }: FreeItem,
	placement: Placement,
	theme: ThemeStyle,
	icons: SlideIcons,
): DrawnItem {
	if (iconArea) return drawIcon(source, placement.rect(iconArea), theme, icons);
	const angle = ((source.rotation ?? 0) * Math.PI) / 180;
	const drawnShapes = shapes.map((shape) => ({
		...shapeElement(placeShape(shape, placement)),
		angle,
	}));
	const drawnText = text && { ...freeTextElement(text, placement), angle };
	if (!drawnText) return { elements: drawnShapes, files: {} };
	const [box] = drawnShapes;
	return { elements: box ? textInsideBox(box, drawnText) : [drawnText], files: {} };
}

function drawIcon(
	{ icon: name, color }: DrawnShape_Serialize,
	area: SceneRect,
	theme: ThemeStyle,
	icons: SlideIcons,
): DrawnItem {
	const icon = name ? icons.get(name)?.drawIn(area) : undefined;
	if (!icon) return { elements: [], files: {} };
	if (!color || !name?.startsWith(ONE_COLOR_ICON)) return icon;
	const strokeColor = themeColor(color, theme);
	return { ...icon, elements: icon.elements.map((element) => ({ ...element, strokeColor })) };
}
