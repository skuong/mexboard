import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import type { DeckSlide } from '../../model/deck';

export type ExportScene = {
	title: string;
	elements: readonly ExcalidrawElement[];
	files: BinaryFiles;
	theme: 'light' | 'dark';
	viewBackgroundColor: string;
	slides: readonly DeckSlide[];
};
