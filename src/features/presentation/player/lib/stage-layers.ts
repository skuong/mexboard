import type { BuildStep } from '../../model/build-step';
import type { DeckSlide } from '../../model/deck';
import { type StepState, visibilityAtClick } from '../../model/step-visibility';
import { playEntrance, stopAnimations } from '../effects/entrance-effects';
import { playExit, VISIBILITY_OPACITY } from '../effects/exit-effects';

/** Finds the layers a step draws on one slide. */
function stepLayers(world: HTMLElement, frameId: string, stepId: string) {
	const selector = `[data-frame-id="${CSS.escape(frameId)}"][data-step-id="${CSS.escape(stepId)}"]`;
	return [...world.querySelectorAll<HTMLElement>(selector)];
}

/** Stops every animation and shows each step as it should look, at once. */
export function settleLayers(world: HTMLElement, states: readonly StepState[]) {
	for (const { frameId, stepId, visibility } of states) {
		for (const layer of stepLayers(world, frameId, stepId)) {
			stopAnimations(layer);
			layer.style.opacity = String(VISIBILITY_OPACITY[visibility]);
		}
	}
}

/** Plays one click of a slide: what leaves from the click before, then what arrives. */
export function playClick(world: HTMLElement, slide: DeckSlide, clickIndex: number) {
	const previous = slide.clicks[clickIndex - 1];
	for (const { step } of previous?.steps ?? []) {
		const visibility = visibilityAtClick(clickIndex - 1, step.exit, clickIndex);
		if (visibility === 'visible') continue;
		for (const layer of stepLayers(world, slide.frameId, step.id)) playExit(layer, visibility);
	}
	for (const { step, startMs } of slide.clicks[clickIndex]?.steps ?? []) {
		for (const layer of stepLayers(world, slide.frameId, step.id)) enter(layer, step, startMs);
	}
}

function enter(layer: HTMLElement, step: BuildStep, startMs: number) {
	stopAnimations(layer);
	layer.style.opacity = '1';
	playEntrance(layer, step.effect, { durationMs: step.durationMs, delayMs: startMs });
}
