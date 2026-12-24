import { hashElementsVersion } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { AppState, BinaryFiles } from '@excalidraw/excalidraw/types';
import type { EditorViewport } from '../../stores/presentation-editor-store';

/** A text that changes whenever an element, the theme, the background or the number of images changes. */
export function sceneVersionKey(
	elements: readonly ExcalidrawElement[],
	appState: AppState,
	files: BinaryFiles,
) {
	return [
		hashElementsVersion(elements),
		appState.theme,
		appState.viewBackgroundColor,
		Object.keys(files).length,
	].join('|');
}

/** The part of Excalidraw's state that says where the canvas looks and how big it is. */
export function viewportOf(appState: AppState): EditorViewport {
	const { scrollX, scrollY, offsetLeft, offsetTop, width, height } = appState;
	return { scrollX, scrollY, offsetLeft, offsetTop, width, height, zoom: appState.zoom.value };
}
