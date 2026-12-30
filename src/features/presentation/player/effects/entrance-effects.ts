import type { BuildEffect } from '../../model/build-step';
import { playSketchIn } from './sketch-in';

export type EffectTiming = {
	durationMs: number;
	delayMs: number;
	/** A CSS easing function. */
	easing: string;
};

/** Leaves room for strokes and arrowheads, which are drawn past the edges of their box. */
const WIPED_IN = 'inset(-48px)';
const WIPED_AWAY = 'inset(-48px calc(100% + 48px) -48px -48px)';

const LAYER_KEYFRAMES: Record<Exclude<BuildEffect, 'sketchIn'>, Keyframe[]> = {
	fade: [{ opacity: 0 }, { opacity: 1 }],
	rise: [
		{ opacity: 0, transform: 'translateY(48px)' },
		{ opacity: 1, transform: 'translateY(0)' },
	],
	zoom: [
		{ opacity: 0, transform: 'scale(0.6)' },
		{ opacity: 1, transform: 'scale(1)' },
	],
	pop: [
		{ opacity: 0, transform: 'scale(0.3)' },
		{ opacity: 1, transform: 'scale(1)' },
	],
	wipe: [
		{ opacity: 1, clipPath: WIPED_AWAY },
		{ opacity: 1, clipPath: WIPED_IN },
	],
};

/**
 * Plays an entrance on a layer that is already shown in its final state.
 * The keyframes hold the start while the delay runs, so nothing flashes early.
 */
export function playEntrance(layer: HTMLElement, effect: BuildEffect, timing: EffectTiming) {
	if (effect === 'sketchIn') {
		playSketchIn(layer, timing);
		return;
	}
	layer.animate(LAYER_KEYFRAMES[effect], {
		duration: timing.durationMs,
		delay: timing.delayMs,
		easing: timing.easing,
		fill: 'backwards',
	});
}

export function stopAnimations(layer: HTMLElement) {
	for (const animation of layer.getAnimations({ subtree: true })) animation.cancel();
}
