import type { DeckSlide } from '../../../model/deck';
import {
	type DeckPosition,
	lastClickIndex,
	nextPosition,
	previousPosition,
	slideStartPosition,
} from '../../../model/deck-position';
import type { DeckCommand } from './deck-controls';

type MoveCommand = Exclude<DeckCommand, 'fullScreen'>;

/** Where a command moves the deck from a position. */
export function positionAfter(
	slides: readonly DeckSlide[],
	position: DeckPosition,
	command: MoveCommand,
): DeckPosition {
	if (command === 'next') return nextPosition(slides, position);
	if (command === 'previous') return previousPosition(slides, position);
	if (command === 'first') return slideStartPosition(slides, 0);
	const lastSlide = slides.length - 1;
	const last = slides[lastSlide];
	return last ? { slideIndex: lastSlide, clickIndex: lastClickIndex(last) } : position;
}

/** The address part that names a slide, counted from 1, such as "#3". */
export function slideHash(position: DeckPosition): string {
	return `#${position.slideIndex + 1}`;
}

/** The slide an address names, so a shared link or a reload opens where it was. */
export function positionFromHash(slides: readonly DeckSlide[], hash: string): DeckPosition {
	const slideNumber = Number.parseInt(hash.replace('#', ''), 10);
	return slideStartPosition(slides, Number.isNaN(slideNumber) ? 0 : slideNumber - 1);
}
