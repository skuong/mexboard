import { CaptureUpdateAction, restore } from '@excalidraw/excalidraw';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { addSavedFonts } from '@/features/installed-fonts/lib/saved-fonts';

export async function applySceneDocument(api: ExcalidrawImperativeAPI, document: string) {
	const data = restore(JSON.parse(document), null, null);
	await addSavedFonts(data.elements);
	api.resetScene();
	api.addFiles(Object.values(data.files));
	api.updateScene({
		elements: data.elements,
		// Keep the app's theme; a saved file carries the theme it was drawn in.
		appState: { ...data.appState, theme: api.getAppState().theme },
		captureUpdate: CaptureUpdateAction.NEVER,
	});
}
