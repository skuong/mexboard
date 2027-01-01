import type { DeckSlide } from '../../model/deck';
import { type DeckPosition, isSamePosition } from '../../model/deck-position';
import { playTimeMs } from '../../model/play-time';

const LAST_FRAMES_MS = 100;

export function createStageRest(slides: readonly DeckSlide[], startPosition: DeckPosition) {
	let current = startPosition;
	let restsAt = 0;

	return function stageRests(position: DeckPosition): Promise<void> {
		if (!isSamePosition(position, current)) {
			restsAt = performance.now() + playTimeMs(slides, current, position) + LAST_FRAMES_MS;
			current = position;
		}
		const waitMs = restsAt - performance.now();
		if (waitMs <= 0) return Promise.resolve();
		return new Promise((resolve) => setTimeout(resolve, waitMs));
	};
}
