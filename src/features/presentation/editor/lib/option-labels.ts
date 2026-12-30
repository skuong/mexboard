import type { BuildEffect, BuildExit, BuildTrigger } from '../../model/build-step';
import type { Easing } from '../../model/easing';
import type { SlideTransition } from '../../model/slide-settings';

export const EFFECT_LABELS: Record<BuildEffect, string> = {
	sketchIn: 'Sketch in',
	fade: 'Fade',
	rise: 'Rise',
	zoom: 'Zoom',
	pop: 'Pop',
	wipe: 'Wipe',
};

export const TRIGGER_LABELS: Record<BuildTrigger, string> = {
	click: 'On click',
	withPrevious: 'With previous',
	afterPrevious: 'After previous',
};

export const EASING_LABELS: Record<Easing, string> = {
	automatic: 'Automatic',
	easeInOut: 'Smooth',
	easeOut: 'Slows down',
	easeIn: 'Speeds up',
	spring: 'Springy',
	linear: 'Steady',
};

export const EXIT_LABELS: Record<BuildExit, string> = {
	stay: 'Stays',
	fadeOut: 'Fades out on the next click',
	dim: 'Dims on the next click',
};

export const TRANSITION_LABELS: Record<SlideTransition, string> = {
	cut: 'Cut',
	fade: 'Fade',
	fly: 'Fly across canvas',
	zoom: 'Zoom out and in',
	morph: 'Morph',
};
