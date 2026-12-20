import { CaptureUpdateAction, restore } from '@excalidraw/excalidraw';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';

/** Replaces the canvas with an `.excalidraw` document, keeping the app's theme. */
export function applySceneDocument(api: ExcalidrawImperativeAPI, document: string) {
	const data = restore(JSON.parse(document), null, null);
	api.resetScene();
	api.addFiles(Object.values(data.files));
	api.updateScene({
		elements: data.elements,
		// Keep the app's theme; a saved file carries the theme it was drawn in.
		appState: { ...data.appState, theme: api.getAppState().theme },
		captureUpdate: CaptureUpdateAction.NEVER,
	});
}
