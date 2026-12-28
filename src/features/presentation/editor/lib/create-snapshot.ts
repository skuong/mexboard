import { getNonDeletedElements } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles, ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { withFontNames } from '@/features/installed-fonts/lib/saved-fonts';
import type { PresentationSnapshot } from '../../present/lib/presentation-events';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { drawingTitle } from './drawing-title';

export function createSnapshot(
	api: ExcalidrawImperativeAPI,
	startFrameId: string | null,
): PresentationSnapshot {
	const elements = getNonDeletedElements(api.getSceneElements());
	const appState = api.getAppState();
	return {
		title: drawingTitle(usePresentationEditorStore.getState().drawingFileName),
		elements: withFontNames(elements),
		files: imagesUsedBy(elements, api.getFiles()),
		theme: appState.theme,
		viewBackgroundColor: appState.viewBackgroundColor,
		startFrameId,
	};
}

function imagesUsedBy(elements: readonly ExcalidrawElement[], allImages: BinaryFiles): BinaryFiles {
	const usedImages: BinaryFiles = {};
	for (const element of elements) {
		if (element.type === 'image' && element.fileId && allImages[element.fileId]) {
			usedImages[element.fileId] = allImages[element.fileId];
		}
	}
	return usedImages;
}
