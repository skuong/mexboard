import type { BuildExit } from './build-step';
import type { DeckSlide } from './deck';
import type { DeckPosition } from './deck-position';

export type StepVisibility = 'hidden' | 'visible' | 'dimmed';

export const VISIBILITY_OPACITY: Record<StepVisibility, number> = {
	hidden: 0,
	visible: 1,
	dimmed: 0.25,
};

export type StepState = { frameId: string; stepId: string; visibility: StepVisibility };

export function visibilityAtClick(
	appearsAt: number,
	exit: BuildExit,
	clickIndex: number,
): StepVisibility {
	if (clickIndex < appearsAt) return 'hidden';
	if (clickIndex === appearsAt || exit === 'stay') return 'visible';
	return exit === 'dim' ? 'dimmed' : 'hidden';
}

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

export function exitingStepIds(slide: DeckSlide, clickIndex: number): string[] {
	const previous = slide.clicks[clickIndex - 1];
	if (!previous) return [];
	return previous.steps.filter(({ step }) => step.exit !== 'stay').map(({ step }) => step.id);
}
