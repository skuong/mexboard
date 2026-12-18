import type { StepVisibility } from '../../model/step-visibility';

const EXIT_MS = 400;

/** Opacity of a layer for each way a step can look. */
export const VISIBILITY_OPACITY: Record<StepVisibility, number> = {
	hidden: 0,
	visible: 1,
	dimmed: 0.25,
};

/** Fades a shown layer out or down to dim, ending in the new state. */
export function playExit(layer: HTMLElement, to: Exclude<StepVisibility, 'visible'>) {
	const from = layer.style.opacity || '1';
	const target = String(VISIBILITY_OPACITY[to]);
	layer.style.opacity = target;
	layer.animate([{ opacity: from }, { opacity: target }], {
		duration: EXIT_MS,
		easing: 'ease-out',
	});
}
