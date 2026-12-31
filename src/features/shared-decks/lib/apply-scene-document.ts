import { CaptureUpdateAction, restore } from '@excalidraw/excalidraw';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { addSavedFonts } from '@/features/installed-fonts/lib/saved-fonts';
import { drawingSettingsOf } from '@/features/kept-colors/lib/drawing-settings';
import { useKeptColorsStore } from '@/features/kept-colors/stores/kept-colors-store';

export async function applySceneDocument(api: ExcalidrawImperativeAPI, document: string) {
	const drawingFile = JSON.parse(document);
	const data = restore(drawingFile, null, null);
	await addSavedFonts(data.elements);
	const { theme: _themeItWasDrawnIn, ...appState } = data.appState;
	useKeptColorsStore.getState().setKeepsColors(drawingSettingsOf(drawingFile).keepsColors);
	api.resetScene();
	api.addFiles(Object.values(data.files));
	api.updateScene({
		elements: data.elements,
		appState,
		captureUpdate: CaptureUpdateAction.NEVER,
	});
}
