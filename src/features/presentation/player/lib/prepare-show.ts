import { addSavedFonts } from '@/features/installed-fonts/lib/saved-fonts';
import { buildDeck, type DeckSlide } from '../../model/deck';
import { type DeckPosition, slideStartPosition } from '../../model/deck-position';
import { type MorphPlans, morphingElementIds, planMorphs } from '../../model/morph-pairs';
import type { PresentationSnapshot } from '../../present/lib/presentation-events';
import { planLayers } from './layer-plan';
import { type RenderedLayer, renderLayers } from './render-layers';
import { loadSceneFonts } from './scene-fonts';

export type PreparedShow = {
	/** The slides that play, hidden ones left out. */
	slides: DeckSlide[];
	layers: RenderedLayer[];
	morphs: MorphPlans;
	theme: 'light' | 'dark';
	background: string;
	startPosition: DeckPosition;
};

export async function prepareShow(snapshot: PresentationSnapshot): Promise<PreparedShow> {
	const allSlides = buildDeck(snapshot.elements);
	const slides = allSlides.filter((slide) => !slide.settings.hidden);
	await addSavedFonts(snapshot.elements);
	await loadSceneFonts(snapshot.elements);
	const morphs = planMorphs(snapshot.elements, slides);
	const plans = planLayers(snapshot.elements, slides, morphingElementIds(morphs));
	const layers = await renderLayers(plans, snapshot);
	return {
		slides,
		layers,
		morphs,
		theme: snapshot.theme,
		background: snapshot.viewBackgroundColor,
		startPosition: slideStartPosition(slides, startIndex(allSlides, slides, snapshot.startFrameId)),
	};
}

/** Starting from a hidden slide starts on the next one that plays. */
function startIndex(allSlides: DeckSlide[], slides: DeckSlide[], startFrameId: string | null) {
	const from = allSlides.findIndex((slide) => slide.frameId === startFrameId);
	if (from < 0) return 0;
	const next = allSlides.slice(from).find((slide) => !slide.settings.hidden);
	return next ? slides.indexOf(next) : slides.length - 1;
}
