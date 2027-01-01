import type { BuildStep } from '../../model/build-step';
import type { DeckSlide } from '../../model/deck';
import { type StepState, VISIBILITY_OPACITY, visibilityAtClick } from '../../model/step-visibility';
import { playEntrance } from '../effects/entrance-effects';
import { playExit } from '../effects/exit-effects';
import { cssEasing, effectCurve } from './easing-curve';

const layerName = (frameId: string, stepId: string) => `${frameId} ${stepId}`;

function stepLayers(world: HTMLElement, frameId: string, stepId: string) {
	const selector = `[data-frame-id="${CSS.escape(frameId)}"][data-step-id="${CSS.escape(stepId)}"]`;
	return [...world.querySelectorAll<HTMLElement>(selector)];
}

export function settleLayers(world: HTMLElement, states: readonly StepState[]) {
	for (const animation of world.getAnimations({ subtree: true })) animation.cancel();
	const opacities = new Map(
		states.map(({ frameId, stepId, visibility }) => [
			layerName(frameId, stepId),
			String(VISIBILITY_OPACITY[visibility]),
		]),
	);
	for (const layer of world.querySelectorAll<HTMLElement>('[data-step-id]')) {
		const { frameId = '', stepId = '' } = layer.dataset;
		const opacity = opacities.get(layerName(frameId, stepId));
		if (opacity && layer.style.opacity !== opacity) layer.style.opacity = opacity;
	}
}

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
	layer.style.opacity = '1';
	playEntrance(layer, step.effect, {
		durationMs: step.durationMs,
		delayMs: startMs,
		easing: cssEasing(effectCurve(step)),
	});
}
