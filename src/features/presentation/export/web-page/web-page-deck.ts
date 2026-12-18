import type { DeckSlide, SceneRect } from '../../model/deck';

/** One picture of the deck, placed in scene coordinates, as the web page draws it. */
export type WebPageLayer = {
	frameId: string;
	/** The step that animates this picture, or null for one that never moves. */
	stepId: string | null;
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
	/** @font-face rules for the drawing's hand-drawn fonts, with the fonts inlined. */
	fontFaces: string;
};

/** Where the page keeps its deck, for the player script to read. */
export const DECK_ELEMENT_ID = 'mexboard-deck';
