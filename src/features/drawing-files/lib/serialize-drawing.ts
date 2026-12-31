import { serializeAsJSON } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { AppState, BinaryFiles } from '@excalidraw/excalidraw/types';
import { withFontNames } from '@/features/installed-fonts/lib/saved-fonts';
import {
	type DrawingSettings,
	withDrawingSettings,
} from '@/features/kept-colors/lib/drawing-settings';

export type DrawingContent = {
	elements: readonly ExcalidrawElement[];
	appState: Partial<AppState>;
	files: BinaryFiles;
	settings: DrawingSettings;
};

/** The text of a drawing file, with what Mexboard adds to Excalidraw's own format. */
export function serializeDrawing({ elements, appState, files, settings }: DrawingContent): string {
	const drawingJson = serializeAsJSON(withFontNames(elements), appState, files, 'local');
	return withDrawingSettings(drawingJson, settings);
}
