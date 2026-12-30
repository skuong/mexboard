import type { BuildEffect, BuildStep } from '../../model/build-step';
import type { Easing } from '../../model/easing';
import type { SlideSettings, SlideTransition } from '../../model/slide-settings';

/** The two control points of a cubic Bézier curve, as in CSS `cubic-bezier()`. */
export type EasingCurve = readonly [x1: number, y1: number, x2: number, y2: number];

export type EasedMotion = { durationMs: number; curve: EasingCurve };

export const EASING_CURVES: Record<Exclude<Easing, 'automatic'>, EasingCurve> = {
	easeInOut: [0.5, 0, 0.5, 1],
	easeOut: [0.33, 1, 0.68, 1],
	easeIn: [0.4, 0.14, 1, 1],
	spring: [0.34, 1.56, 0.64, 1],
	linear: [0, 0, 1, 1],
};

const AUTOMATIC_EFFECT_CURVES: Record<BuildEffect, EasingCurve> = {
	sketchIn: EASING_CURVES.easeInOut,
	fade: EASING_CURVES.easeOut,
	rise: EASING_CURVES.easeOut,
	zoom: EASING_CURVES.easeOut,
	pop: EASING_CURVES.spring,
	wipe: EASING_CURVES.easeOut,
};

const AUTOMATIC_TRANSITION_CURVES: Record<SlideTransition, EasingCurve> = {
	cut: EASING_CURVES.linear,
	fade: EASING_CURVES.linear,
	fly: EASING_CURVES.easeInOut,
	zoom: EASING_CURVES.easeInOut,
	morph: EASING_CURVES.easeInOut,
};

export function effectCurve({ effect, easing }: Pick<BuildStep, 'effect' | 'easing'>): EasingCurve {
	return easing === 'automatic' ? AUTOMATIC_EFFECT_CURVES[effect] : EASING_CURVES[easing];
}

export function transitionCurve({
	transition,
	transitionEasing,
}: Pick<SlideSettings, 'transition' | 'transitionEasing'>): EasingCurve {
	return transitionEasing === 'automatic'
		? AUTOMATIC_TRANSITION_CURVES[transition]
		: EASING_CURVES[transitionEasing];
}

export function cssEasing(curve: EasingCurve): string {
	return `cubic-bezier(${curve.join(', ')})`;
}
