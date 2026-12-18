import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import type { DeckSlide } from '../../model/deck';

/** The drawing as it was when Export was pressed, with the slides that play. */
export type ExportScene = {
	/** The drawing's file name without its extension, used to name exports. */
	title: string;
	elements: readonly ExcalidrawElement[];
	files: BinaryFiles;
	theme: 'light' | 'dark';
	viewBackgroundColor: string;
	slides: readonly DeckSlide[];
};
