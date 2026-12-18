import { buildDeck, type DeckSlide } from '../../model/deck';
import { type DeckPosition, slideStartPosition } from '../../model/deck-position';
import type { PresentationSnapshot } from '../../present/lib/presentation-events';
import { planLayers } from './layer-plan';
import { type RenderedLayer, renderLayers } from './render-layers';
import { loadSceneFonts } from './scene-fonts';

/** Everything a stage needs to play the deck, drawn once when the window opens. */
export type PreparedShow = {
	/** The slides that play, hidden ones left out. */
	slides: DeckSlide[];
	layers: RenderedLayer[];
	theme: 'light' | 'dark';
	background: string;
	startPosition: DeckPosition;
};

export async function prepareShow(snapshot: PresentationSnapshot): Promise<PreparedShow> {
	const allSlides = buildDeck(snapshot.elements);
	const slides = allSlides.filter((slide) => !slide.settings.hidden);
	await loadSceneFonts(snapshot.elements);
	const layers = await renderLayers(planLayers(snapshot.elements, slides), snapshot);
	return {
		slides,
		layers,
		theme: snapshot.theme,
		background: snapshot.viewBackgroundColor,
		startPosition: slideStartPosition(slides, startIndex(allSlides, slides, snapshot.startFrameId)),
	};
}

/** The slide to start on. Starting from a hidden slide starts on the next one that plays. */
function startIndex(allSlides: DeckSlide[], slides: DeckSlide[], startFrameId: string | null) {
	const from = allSlides.findIndex((slide) => slide.frameId === startFrameId);
	if (from < 0) return 0;
	const next = allSlides.slice(from).find((slide) => !slide.settings.hidden);
	return next ? slides.indexOf(next) : slides.length - 1;
}
