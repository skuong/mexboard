import type { DrawnShape_Serialize, OutlineSlide_Serialize } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import { pictureParts } from '../layout/picture/picture-parts';
import { placePicture } from '../layout/picture/place-picture';
import type { SlideShape } from '../layout/slide-shape';
import { readPicture } from '../picture/read-picture';
import type { TextRuler } from '../text-ruler';
import type { ThemeStyle } from '../theme/slide-themes';
import type { ArrowTarget } from './arrow-between';
import { boxShape } from './box-shape';
import type { FreeText } from './free-text';
import { arrowShape, lineShape } from './line-shape';
import { areaOf, isBoxKind } from './shape-kinds';
import { textInBox } from './text-in-box';
import { textOnSlide, titleOnSlide } from './text-on-slide';

export type FreeItem = {
	source: DrawnShape_Serialize;
	shapes: SlideShape[];
	text: FreeText | null;
	iconArea: SceneRect | null;
};

export function planFreeDrawing(
	{ shapes: sources = [], title }: OutlineSlide_Serialize,
	theme: ThemeStyle,
	ruler: TextRuler,
): FreeItem[] {
	const items = sources.map((source) => planItem(source, title, theme, ruler));
	const arrowTargets = new Map(
		items.flatMap((item) => (item.source.id ? [[item.source.id, arrowTarget(item)]] : [])),
	);
	return items.map((item) =>
		item.source.kind === 'arrow'
			? { ...item, shapes: [arrowShape(item.source, arrowTargets, theme)] }
			: item,
	);
}

function planItem(
	source: DrawnShape_Serialize,
	slideTitle: string | null | undefined,
	theme: ThemeStyle,
	ruler: TextRuler,
): FreeItem {
	const emptyItem: FreeItem = { source, shapes: [], text: null, iconArea: null };
	switch (source.kind) {
		case 'rectangle':
		case 'ellipse':
		case 'diamond': {
			const text = textInBox(source, source.kind, theme, ruler);
			return { ...emptyItem, shapes: [boxShape(source, source.kind, theme)], text };
		}
		case 'line':
			return { ...emptyItem, shapes: [lineShape(source, theme)] };
		case 'text':
			return { ...emptyItem, text: textOnSlide(source, theme, ruler) };
		case 'title':
			return { ...emptyItem, text: titleOnSlide(source, slideTitle, theme, ruler) };
		case 'picture':
			return { ...emptyItem, shapes: pictureShapes(source, theme) };
		case 'icon':
			return { ...emptyItem, iconArea: areaOf(source) };
		case 'arrow':
			return emptyItem;
	}
}

function pictureShapes(source: DrawnShape_Serialize, theme: ThemeStyle): SlideShape[] {
	const placedPicture = placePicture(readPicture(source.drawing ?? ''), areaOf(source));
	return pictureParts(placedPicture, theme).shapes.map(({ shape }) => shape);
}

function arrowTarget({ source, text }: FreeItem): ArrowTarget {
	if (isBoxKind(source.kind)) return { kind: source.kind, area: areaOf(source) };
	return { kind: 'rectangle', area: text?.area ?? areaOf(source) };
}
