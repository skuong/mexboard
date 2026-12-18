import type { DeckSlide } from '../../model/deck';
import { type DeckPosition, lastClickIndex } from '../../model/deck-position';
import type { PageMode } from './export-options';

/** One page of an export: a slide at one of its clicks. */
export type ExportPage = {
	slide: DeckSlide;
	/** Where the deck stands on this page, among the slides that play. */
	position: DeckPosition;
};

/**
 * The pages to export from the slides that play. A page per slide shows each
 * slide as it ends, with every animation done; a page per click shows each step.
 */
export function exportPages(slides: readonly DeckSlide[], pageMode: PageMode): ExportPage[] {
	return slides.flatMap((slide, slideIndex) => {
		const last = lastClickIndex(slide);
		const clickIndexes =
			pageMode === 'slide' ? [last] : Array.from({ length: last + 1 }, (_, index) => index);
		return clickIndexes.map((clickIndex) => ({ slide, position: { slideIndex, clickIndex } }));
	});
}
