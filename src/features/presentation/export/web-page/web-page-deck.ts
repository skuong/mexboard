import type { DeckSlide, SceneRect } from '../../model/deck';
import type { MorphPlans } from '../../model/morph-pairs';

export type WebPageLayer = {
	frameId: string;
	stepId: string | null;
	morphId: string | null;
	rect: SceneRect;
	/** Excalidraw's own SVG export of the picture's shapes. */
	markup: string;
};

export type WebPageDeck = {
	title: string;
	theme: 'light' | 'dark';
	background: string;
	slides: DeckSlide[];
	layers: WebPageLayer[];
	/** Which shapes turn into which on each slide that arrives by Morph. */
	morphs: MorphPlans;
	/** @font-face rules for the drawing's hand-drawn fonts, with the fonts inlined. */
	fontFaces: string;
};

export const DECK_ELEMENT_ID = 'mexboard-deck';
