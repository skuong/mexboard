import { type StepVisibility, VISIBILITY_OPACITY } from '../../model/step-visibility';

const EXIT_MS = 400;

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
