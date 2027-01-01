import type { DeckSlide, SceneRect } from '../../model/deck';
import type { MorphPlans } from '../../model/morph-pairs';

export type WebPageLayer = {
	frameId: string;
	stepId: string | null;
	morphId: string | null;
	rect: SceneRect;
	markup: string;
};

export type WebPageDeck = {
	title: string;
	theme: 'light' | 'dark';
	background: string;
	slides: DeckSlide[];
	layers: WebPageLayer[];
	morphs: MorphPlans;
	fontFaces: string;
};

export const DECK_ELEMENT_ID = 'mexboard-deck';
