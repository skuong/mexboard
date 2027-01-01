import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { DesignProblem, OutlineSlide_Serialize, SlideLayout, SlideTheme } from '@/bindings';
import type { DeckSlide } from '@/features/presentation/model/deck';
import { type PartRole, readOutlinePart } from '../outline/outline-part';
import { slideLayout } from '../outline/slide-layout';
import { SLIDE_WIDTH } from './design-limits';

export type DrawnText = {
	role: PartRole;
	text: string;
	fontSize: number;
	left: number;
	right: number;
	bottom: number;
};

export type DrawnSlide = {
	outline: OutlineSlide_Serialize;
	layout: SlideLayout;
	theme: SlideTheme;
	notes: string;
	transition: DeckSlide['settings']['transition'];
	texts: DrawnText[];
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
	const pieces = slide.elementIds.flatMap((id) => {
		const element = elementsById.get(id);
		if (!element) return [];
		const part = readOutlinePart(element);
		return part?.slideKey === outline.key ? [{ element, role: part.role }] : [];
	});
	return {
		outline,
		layout: slideLayout(outline),
		theme,
		notes: slide.settings.notes,
		transition: slide.settings.transition,
		texts: pieces.flatMap(({ element, role }) => readDrawnText(element, role, slide)),
		diagramShapeCount: pieces.filter(
			({ element, role }) => role === 'diagram' && DIAGRAM_SHAPES.includes(element.type),
		).length,
	};
}

function readDrawnText(
	element: ExcalidrawElement,
	role: PartRole,
	{ rect }: DeckSlide,
): DrawnText[] {
	if (element.type !== 'text') return [];
	const scale = SLIDE_WIDTH / rect.width;
	const left = (element.x - rect.x) * scale;
	return [
		{
			role,
			text: element.text,
			fontSize: element.fontSize * scale,
			left,
			right: left + element.width * scale,
			bottom: (element.y + element.height - rect.y) * scale,
		},
	];
}
