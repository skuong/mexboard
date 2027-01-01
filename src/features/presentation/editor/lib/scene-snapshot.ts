import { hashElementsVersion } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { AppState, BinaryFiles } from '@excalidraw/excalidraw/types';
import type { EditorViewport } from '../../stores/presentation-editor-store';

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

export function viewportOf(appState: AppState): EditorViewport {
	const { scrollX, scrollY, width, height } = appState;
	return { scrollX, scrollY, width, height, zoom: appState.zoom.value };
}
