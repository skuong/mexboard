import type { DesignProblem } from '@/bindings';
import { clicksInDrawing } from '../../outline/free-drawing/click-steps';
import { placesOwnTitle } from '../../outline/free-drawing/shape-kinds';
import {
	LARGEST_SHARE_OF_MOVING_SLIDES,
	SAME_LAYOUTS_IN_A_ROW,
	SHORTEST_DECK_WITH_A_TITLE_SLIDE,
	SHORTEST_DECK_WITH_STILL_SLIDES,
} from '../design-limits';
import type { DrawnSlide } from '../drawn-slide';

const MOVING_TRANSITIONS: readonly string[] = ['fly', 'zoom', 'morph'];
const LIST_LAYOUTS: readonly string[] = ['bullets', 'cards'];

export function deckProblems(slides: readonly DrawnSlide[]): DesignProblem[] {
	return [
		...missingTitleSlide(slides),
		...repeatedTitles(slides),
		...repeatedLayouts(slides),
		...tooMuchMotion(slides),
	];
}

function missingTitleSlide(slides: readonly DrawnSlide[]): DesignProblem[] {
	if (slides.length < SHORTEST_DECK_WITH_A_TITLE_SLIDE || startsWithTitle(slides[0])) return [];
	return [
		{
			rule: 'missingTitleSlide',
			advice: 'The deck starts without a title slide. Add one that says what the talk is about.',
		},
	];
}

const startsWithTitle = (first: DrawnSlide | undefined) =>
	first?.layout === 'title' || (first !== undefined && placesOwnTitle(first.outline));

function repeatedTitles(slides: readonly DrawnSlide[]): DesignProblem[] {
	const seenTitles = new Set<string>();
	return slides.flatMap(({ outline }): DesignProblem[] => {
		const title = outline.title?.trim().toLowerCase();
		if (!title) return [];
		if (!seenTitles.has(title)) {
			seenTitles.add(title);
			return [];
		}
		return [
			{
				slideKey: outline.key,
				rule: 'repeatedTitle',
				advice: 'An earlier slide has the same title. Say what this slide adds.',
			},
		];
	});
}

function repeatedLayouts(slides: readonly DrawnSlide[]): DesignProblem[] {
	let sameInARow = 0;
	return slides.flatMap(({ outline, layout }, index): DesignProblem[] => {
		sameInARow = layout === slides[index - 1]?.layout ? sameInARow + 1 : 1;
		if (!LIST_LAYOUTS.includes(layout) || sameInARow !== SAME_LAYOUTS_IN_A_ROW) return [];
		return [
			{
				slideKey: outline.key,
				rule: 'repeatedLayout',
				advice: `This is slide ${SAME_LAYOUTS_IN_A_ROW} in a row with only ${layout}. Show this one as a diagram or in another layout.`,
			},
		];
	});
}

function tooMuchMotion(slides: readonly DrawnSlide[]): DesignProblem[] {
	const movingCount = slides.filter(
		({ outline, transition }) =>
			outline.build === 'eachBullet' ||
			clicksInDrawing(outline.shapes ?? []) > 0 ||
			MOVING_TRANSITIONS.includes(transition),
	).length;
	const mostMoving = slides.length * LARGEST_SHARE_OF_MOVING_SLIDES;
	if (slides.length < SHORTEST_DECK_WITH_STILL_SLIDES || movingCount <= mostMoving) return [];
	return [
		{
			rule: 'tooMuchMotion',
			advice: `${movingCount} of ${slides.length} slides move. Keep clicks, fly, zoom and morph for the slides where movement explains something, and use fade or cut for the rest.`,
		},
	];
}
