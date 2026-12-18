import type { DeckPosition } from '../../../model/deck-position';

/** How long the slide number stays after the deck moves. */
const SHOWN_MS = 1500;

/** The small "3 / 9" that shows for a moment each time the deck moves. */
export function createSlideCounter(element: HTMLElement, slideCount: number) {
	let hideTimer: number | undefined;
	return (position: DeckPosition) => {
		element.textContent = `${position.slideIndex + 1} / ${slideCount}`;
		element.classList.add('shown');
		window.clearTimeout(hideTimer);
		hideTimer = window.setTimeout(() => element.classList.remove('shown'), SHOWN_MS);
	};
}
