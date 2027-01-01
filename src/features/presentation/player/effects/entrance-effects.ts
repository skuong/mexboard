import type { BuildEffect } from '../../model/build-step';
import { playSketchIn } from './sketch-in';
import { playWipeIn } from './wipe-in';

export type EffectTiming = {
	durationMs: number;
	delayMs: number;
	easing: string;
};

const LAYER_KEYFRAMES: Record<Exclude<BuildEffect, 'sketchIn' | 'wipe'>, Keyframe[]> = {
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
};

export function playEntrance(layer: HTMLElement, effect: BuildEffect, timing: EffectTiming) {
	if (effect === 'sketchIn') {
		playSketchIn(layer, timing);
		return;
	}
	if (effect === 'wipe') {
		playWipeIn(layer, timing);
		return;
	}
	layer.animate(LAYER_KEYFRAMES[effect], {
		duration: timing.durationMs,
		delay: timing.delayMs,
		easing: timing.easing,
		fill: 'backwards',
	});
}
