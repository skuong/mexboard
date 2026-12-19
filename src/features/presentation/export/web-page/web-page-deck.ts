import type { DeckSlide, SceneRect } from '../../model/deck';
import type { MorphPlans } from '../../model/morph-pairs';

/** One picture of the deck, placed in scene coordinates, as the web page draws it. */
export type WebPageLayer = {
	frameId: string;
	/** The step that animates this picture, or null for one that never moves. */
	stepId: string | null;
	/** The shape this picture draws alone because it morphs, or null. */
	morphId: string | null;
	rect: SceneRect;
	/** Excalidraw's own SVG export of the picture's shapes. */
	markup: string;
};

/** Everything an exported web page needs to play the deck, saved inside the page. */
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

/** Where the page keeps its deck, for the player script to read. */
export const DECK_ELEMENT_ID = 'mexboard-deck';
