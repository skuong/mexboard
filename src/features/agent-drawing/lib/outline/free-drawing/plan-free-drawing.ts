import type { DrawnShape_Serialize, OutlineSlide_Serialize } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import { pictureParts } from '../layout/picture/picture-parts';
import { placePicture } from '../layout/picture/place-picture';
import type { SlidePoint, SlideShape } from '../layout/slide-shape';
import { readPicture } from '../picture/read-picture';
import type { TextRuler } from '../text-ruler';
import type { ThemeStyle } from '../theme/slide-themes';
import { type ArrowTarget, arrowPoints } from './arrow-between';
import { type FreeText, freeText, textInBox } from './free-text';
import { areaOf, type BoxKind, isBoxKind } from './shape-kinds';
import { shapePaint } from './shape-paint';

export type FreeItem = {
	source: DrawnShape_Serialize;
	shapes: SlideShape[];
	text: FreeText | null;
	iconArea: SceneRect | null;
};

export function planFreeDrawing(
	{ shapes = [], title }: OutlineSlide_Serialize,
	theme: ThemeStyle,
	ruler: TextRuler,
): FreeItem[] {
	const items = shapes.map((source): FreeItem => {
		const nothing = { source, shapes: [], text: null, iconArea: null };
		const { kind } = source;
		if (isBoxKind(kind)) {
			const text = textInBox(source, kind, theme, ruler);
			return { ...nothing, shapes: [boxShape(source, kind, theme)], text };
		}
		if (kind === 'text' || kind === 'title') {
			return { ...nothing, text: freeText(source, title, theme, ruler) };
		}
		if (kind === 'picture') {
			const placed = placePicture(readPicture(source.drawing ?? ''), areaOf(source));
			const pictureShapes = pictureParts(placed, theme).shapes.map(({ shape }) => shape);
			return { ...nothing, shapes: pictureShapes };
		}
		if (kind === 'icon') return { ...nothing, iconArea: areaOf(source) };
		return nothing;
	});
	return items.map((item) => {
		const { kind } = item.source;
		if (kind !== 'line' && kind !== 'arrow') return item;
		return { ...item, shapes: [lineShape(item.source, kind, items, theme)] };
	});
}

function boxShape(source: DrawnShape_Serialize, kind: BoxKind, theme: ThemeStyle): SlideShape {
	const paint = shapePaint(source, theme);
	if (kind !== 'rectangle') return { kind, ...areaOf(source), ...paint };
	return { kind, ...areaOf(source), cornerRadius: source.cornerRadius ?? 0, ...paint };
}

function lineShape(
	source: DrawnShape_Serialize,
	kind: 'line' | 'arrow',
	items: readonly FreeItem[],
	theme: ThemeStyle,
): SlideShape {
	const given = (source.points ?? []).map(([x, y]): SlidePoint => [x ?? 0, y ?? 0]);
	const paint = shapePaint(source, theme);
	const isCurved = source.curved ?? false;
	if (kind === 'arrow') {
		const from = arrowTarget(source.from, items);
		const to = arrowTarget(source.to, items);
		return { kind, points: arrowPoints({ from, to, points: given }), isCurved, ...paint };
	}
	const points = paint.fill ? [...given, ...given.slice(0, 1)] : given;
	return { kind, points, isCurved, ...paint };
}

function arrowTarget(
	id: string | null | undefined,
	items: readonly FreeItem[],
): ArrowTarget | undefined {
	const item = id ? items.find(({ source }) => source.id === id) : undefined;
	if (!item) return undefined;
	const { kind } = item.source;
	if (isBoxKind(kind)) return { kind, area: areaOf(item.source) };
	return { kind: 'rectangle', area: item.text?.area ?? areaOf(item.source) };
}
