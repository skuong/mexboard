import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { AppState, BinaryFiles } from '@excalidraw/excalidraw/types';
import type { DrawingSave } from '@/bindings';

/** One drawing, as a job sees it: in the Draw window, or in its file. */
export type DrawingScene = {
	fileName: string;
	/** False for a drawing an outline is about to create. */
	exists: boolean;
	/** True when the drawing is on screen in the Draw window. */
	openInWindow: boolean;
	/** Whether the drawing is saved as it is now, for a job that changes nothing. */
	currentSaveState: DrawingSave;
	/** Every element, deleted ones included, in z-order. */
	elements: readonly ExcalidrawElement[];
	files: BinaryFiles;
	appState: Partial<AppState>;
	/** Puts the new elements in place and saves them where it can. */
	write: (elements: readonly ExcalidrawElement[], newFiles?: BinaryFiles) => Promise<DrawingSave>;
};
