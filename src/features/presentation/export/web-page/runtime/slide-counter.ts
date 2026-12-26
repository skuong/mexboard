import type { DeckPosition } from '../../../model/deck-position';

const SHOWN_MS = 1500;

export function createSlideCounter(element: HTMLElement, slideCount: number) {
	let hideTimer: number | undefined;
	return (position: DeckPosition) => {
		element.textContent = `${position.slideIndex + 1} / ${slideCount}`;
		element.classList.add('shown');
		window.clearTimeout(hideTimer);
		hideTimer = window.setTimeout(() => element.classList.remove('shown'), SHOWN_MS);
	};
}
