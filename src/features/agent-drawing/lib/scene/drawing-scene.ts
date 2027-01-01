import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { AppState, BinaryFiles } from '@excalidraw/excalidraw/types';
import type { DrawingSave } from '@/bindings';

export type NewDrawingLook = { backgroundColor: string; keepsColors: boolean };

export type DrawingScene = {
	fileName: string;
	exists: boolean;
	openInWindow: boolean;
	currentSaveState: DrawingSave;
	elements: readonly ExcalidrawElement[];
	files: BinaryFiles;
	appState: Partial<AppState>;
	write: (
		elements: readonly ExcalidrawElement[],
		newFiles?: BinaryFiles,
		lookIfNew?: NewDrawingLook,
	) => Promise<DrawingSave>;
};
