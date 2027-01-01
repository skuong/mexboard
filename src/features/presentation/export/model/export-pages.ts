import type { DeckSlide } from '../../model/deck';
import { type DeckPosition, lastClickIndex } from '../../model/deck-position';
import type { PageMode } from './export-options';

export type ExportPage = {
	slide: DeckSlide;
	position: DeckPosition;
};

export function exportPages(slides: readonly DeckSlide[], pageMode: PageMode): ExportPage[] {
	return slides.flatMap((slide, slideIndex) => {
		const last = lastClickIndex(slide);
		const clickIndexes =
			pageMode === 'slide' ? [last] : Array.from({ length: last + 1 }, (_, index) => index);
		return clickIndexes.map((clickIndex) => ({ slide, position: { slideIndex, clickIndex } }));
	});
}
