import { getNonDeletedElements } from '@excalidraw/excalidraw';
import type { BinaryFiles, ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import type { PresentationSnapshot } from '../../present/lib/presentation-events';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { drawingTitle } from './drawing-title';

/** Copies what the presentation windows need, with only the images the drawing uses. */
export function createSnapshot(
	api: ExcalidrawImperativeAPI,
	startFrameId: string | null,
): PresentationSnapshot {
	const elements = getNonDeletedElements(api.getSceneElements());
	const appState = api.getAppState();
	const allFiles = api.getFiles();
	const files: BinaryFiles = {};
	for (const element of elements) {
		if (element.type === 'image' && element.fileId && allFiles[element.fileId]) {
			files[element.fileId] = allFiles[element.fileId];
		}
	}
	return {
		title: drawingTitle(usePresentationEditorStore.getState().drawingFileName),
		elements,
		files,
		theme: appState.theme,
		viewBackgroundColor: appState.viewBackgroundColor,
		startFrameId,
	};
}
