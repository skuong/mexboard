import { type BuildStep, DEFAULT_BUILD_STEP } from '../../model/build-step';
import type { DeckSlide } from '../../model/deck';

export function newBuildStep(slide: DeckSlide): BuildStep {
	const orders = slide.clicks.flatMap((click) => click.steps.map(({ step }) => step.order));
	return {
		...DEFAULT_BUILD_STEP,
		id: crypto.randomUUID(),
		order: orders.length > 0 ? Math.max(...orders) + 1 : 0,
	};
}
