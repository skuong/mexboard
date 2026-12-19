import { renderPagePng } from '../../export/lib/render-page';
import type { DeckSlide } from '../../model/deck';
import type { DeckPosition } from '../../model/deck-position';
import type { PresentationSnapshot } from '../../present/lib/presentation-events';

/** Small enough to send with every click, large enough to read on a phone. */
const IMAGE_LONG_SIDE = 640;
/** Pictures larger than this, as a data URL, are left out, to keep each message small. */
const MAX_IMAGE_LENGTH = 400_000;

/**
 * Draws the slide as it shows at a position, for the phone remote. Each
 * position is drawn once and kept, so going back and forth costs nothing.
 */
export function createRemoteSlideImages(
	snapshot: PresentationSnapshot,
	slides: readonly DeckSlide[],
) {
	const scene = { ...snapshot, slides };
	const drawn = new Map<string, Promise<string | null>>();

	return (position: DeckPosition): Promise<string | null> => {
		const key = `${position.slideIndex}:${position.clickIndex}`;
		const slide = slides[position.slideIndex];
		if (!slide) return Promise.resolve(null);
		let image = drawn.get(key);
		if (!image) {
			image = renderPagePng(scene, { slide, position }, 'asShown', IMAGE_LONG_SIDE)
				.then(toDataUrl)
				.then((url) => (url.length <= MAX_IMAGE_LENGTH ? url : null))
				.catch(() => null);
			drawn.set(key, image);
		}
		return image;
	};
}

function toDataUrl(blob: Blob): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result));
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(blob);
	});
}
