import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { DesignProblem, OutlineSlide_Serialize } from '@/bindings';
import { buildDeck } from '@/features/presentation/model/deck';
import { readOutlinePart } from '../outline/outline-part';
import { DEFAULT_THEME } from '../outline/theme/slide-themes';
import { type DrawnSlide, readDrawnSlide, type SlideProblem } from './drawn-slide';
import { chartProblems } from './rules/chart-problems';
import { comparisonProblems } from './rules/comparison-problems';
import { contentProblems } from './rules/content-problems';
import { deckProblems } from './rules/deck-problems';
import { hiddenContentProblems } from './rules/hidden-content-problems';
import { iconAndDiagramProblems } from './rules/icon-and-diagram-problems';
import { labelProblems } from './rules/label-problems';
import { lowContrastProblems } from './rules/low-contrast-problems';
import { notesProblems } from './rules/notes-problems';
import { overlappingTextProblems } from './rules/overlapping-text-problems';
import { smallDrawnTextProblems } from './rules/small-drawn-text-problems';
import { spaceProblems } from './rules/space-problems';
import { textPastShapeProblems } from './rules/text-past-shape-problems';
import { titleProblems } from './rules/title-problems';

const SLIDE_RULES: readonly ((slide: DrawnSlide) => SlideProblem[])[] = [
	titleProblems,
	contentProblems,
	hiddenContentProblems,
	chartProblems,
	comparisonProblems,
	iconAndDiagramProblems,
	labelProblems,
	smallDrawnTextProblems,
	overlappingTextProblems,
	textPastShapeProblems,
	lowContrastProblems,
	spaceProblems,
	notesProblems,
];

export function findDesignProblems(
	elements: readonly ExcalidrawElement[],
	outlines: readonly OutlineSlide_Serialize[],
): DesignProblem[] {
	const elementsById = new Map(elements.map((element) => [element.id, element]));
	const outlineByKey = new Map(outlines.map((outline) => [outline.key, outline]));
	const shownSlides = buildDeck(elements).filter(({ settings }) => !settings.hidden);
	const drawnSlides = shownSlides.flatMap((slide) => {
		const frame = elementsById.get(slide.frameId);
		const part = frame ? readOutlinePart(frame) : null;
		const outline = part && outlineByKey.get(part.slideKey);
		if (!outline) return [];
		return [readDrawnSlide(outline, part.theme ?? DEFAULT_THEME, slide, elementsById)];
	});
	const problemsOnSlides = drawnSlides.flatMap((slide) =>
		SLIDE_RULES.flatMap((findProblems) => findProblems(slide)).map((problem) => ({
			slideKey: slide.outline.key,
			...problem,
		})),
	);
	const hasEverySlide = drawnSlides.length === shownSlides.length;
	return hasEverySlide ? [...problemsOnSlides, ...deckProblems(drawnSlides)] : problemsOnSlides;
}
