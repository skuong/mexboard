import type { BuildExit } from './build-step';
import type { DeckSlide } from './deck';
import type { DeckPosition } from './deck-position';

export type StepVisibility = 'hidden' | 'visible' | 'dimmed';

/** Opacity of a step's shapes for each way it can look. */
export const VISIBILITY_OPACITY: Record<StepVisibility, number> = {
	hidden: 0,
	visible: 1,
	dimmed: 0.25,
};

/**
 * How one step looks. Steps are named by slide and id together, because a
 * shape copied to another slide keeps its step id.
 */
export type StepState = { frameId: string; stepId: string; visibility: StepVisibility };

/** Visibility of a step that appears on `appearsAt` when the slide is at `clickIndex`. */
export function visibilityAtClick(
	appearsAt: number,
	exit: BuildExit,
	clickIndex: number,
): StepVisibility {
	if (clickIndex < appearsAt) return 'hidden';
	if (clickIndex === appearsAt || exit === 'stay') return 'visible';
	return exit === 'dim' ? 'dimmed' : 'hidden';
}

/**
 * How every step in the deck looks once the presentation has settled at a
 * position. Slides already shown keep their last click; slides still to come
 * show nothing that animates, so the camera flying past them gives nothing away.
 * A click index of -1 on the current slide means "before its automatic steps".
 */
export function stepVisibilities(
	slides: readonly DeckSlide[],
	position: DeckPosition,
): StepState[] {
	return slides.flatMap((slide, slideIndex) => {
		const clickIndex = clickIndexForSlide(slide, slideIndex, position);
		return slide.clicks.flatMap((click, appearsAt) =>
			click.steps.map(({ step }) => ({
				frameId: slide.frameId,
				stepId: step.id,
				visibility: visibilityAtClick(appearsAt, step.exit, clickIndex),
			})),
		);
	});
}

function clickIndexForSlide(slide: DeckSlide, slideIndex: number, position: DeckPosition) {
	if (slideIndex < position.slideIndex) return slide.clicks.length - 1;
	if (slideIndex > position.slideIndex) return -1;
	return position.clickIndex;
}

/** Steps on the slide that leave or dim when this click starts. */
export function exitingStepIds(slide: DeckSlide, clickIndex: number): string[] {
	const previous = slide.clicks[clickIndex - 1];
	if (!previous) return [];
	return previous.steps.filter(({ step }) => step.exit !== 'stay').map(({ step }) => step.id);
}
