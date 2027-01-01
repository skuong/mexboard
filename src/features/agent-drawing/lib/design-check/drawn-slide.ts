import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { DesignProblem, OutlineSlide_Serialize, SlideLayout, SlideTheme } from '@/bindings';
import type { DeckSlide } from '@/features/presentation/model/deck';
import { readOutlinePart } from '../outline/outline-part';
import { slideLayout } from '../outline/slide-layout';
import { type DrawnText, readDrawnText } from './drawn-text';
import { edgesOnSlide } from './edges';
import { type PlacedShape, readPlacedShape } from './placed-shape';

export type DrawnSlide = {
	outline: OutlineSlide_Serialize;
	layout: SlideLayout;
	theme: SlideTheme;
	notes: string;
	transition: DeckSlide['settings']['transition'];
	texts: DrawnText[];
	placedShapes: PlacedShape[];
	diagramShapeCount: number;
};

export type SlideProblem = Pick<DesignProblem, 'rule' | 'advice'>;

const DIAGRAM_SHAPES: readonly string[] = ['rectangle', 'diamond', 'ellipse'];

export function readDrawnSlide(
	outline: OutlineSlide_Serialize,
	theme: SlideTheme,
	slide: DeckSlide,
	elementsById: ReadonlyMap<string, ExcalidrawElement>,
): DrawnSlide {
	const pieces = slide.elementIds.flatMap((id, paintedAt) => {
		const element = elementsById.get(id);
		if (!element) return [];
		const part = readOutlinePart(element);
		if (part?.slideKey !== outline.key) return [];
		return [{ element, role: part.role, edges: edgesOnSlide(element, slide.rect), paintedAt }];
	});
	return {
		outline,
		layout: slideLayout(outline),
		theme,
		notes: slide.settings.notes,
		transition: slide.settings.transition,
		texts: pieces.flatMap(({ element, role, edges, paintedAt }) =>
			readDrawnText(element, role, edges, paintedAt),
		),
		placedShapes: pieces.flatMap(({ element, edges, paintedAt }) =>
			readPlacedShape(element, edges, paintedAt),
		),
		diagramShapeCount: pieces.filter(
			({ element, role }) => role === 'diagram' && DIAGRAM_SHAPES.includes(element.type),
		).length,
	};
}
