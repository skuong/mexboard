import type { BuildEffect } from '../../model/build-step';
import { playSketchIn } from './sketch-in';

export type EffectTiming = { durationMs: number; delayMs: number };

const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const POP_EASE = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

/** Keyframes for the effects that move a whole layer at once. */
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
		{ opacity: 1, clipPath: 'inset(-10% 110% -10% -10%)' },
		{ opacity: 1, clipPath: 'inset(-10% -10% -10% -10%)' },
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
		easing: effect === 'pop' ? POP_EASE : EASE_OUT,
		fill: 'backwards',
	});
}

/** Stops every animation on a layer and the shapes inside it, leaving its final state. */
export function stopAnimations(layer: HTMLElement) {
	for (const animation of layer.getAnimations({ subtree: true })) animation.cancel();
}
