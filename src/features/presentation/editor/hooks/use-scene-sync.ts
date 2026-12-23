import { getNonDeletedElements, hashElementsVersion } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { AppState, BinaryFiles, ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { useEffect } from 'react';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { PRESENTATION_SIDEBAR_NAME } from '../lib/sidebar-name';

/**
 * Copies what the presentation tools need from the canvas into the store,
 * at most once per frame, and only the parts that changed.
 */
export function useSceneSync(api: ExcalidrawImperativeAPI | null) {
	useEffect(() => {
		const store = usePresentationEditorStore.getState();
		store.setApi(api);
		if (!api) return;

		let pendingFrame: number | null = null;
		let lastSceneKey = '';
		let lastSelectionKey = '';
		let lastViewportKey = '';

		const sync = () => {
			pendingFrame = null;
			const elements = api.getSceneElementsIncludingDeleted();
			const appState = api.getAppState();
			const files = api.getFiles();

			const sceneKey = sceneVersionKey(elements, appState, files);
			if (sceneKey !== lastSceneKey) {
				lastSceneKey = sceneKey;
				store.setScene({
					elements: getNonDeletedElements(elements),
					files,
					theme: appState.theme,
					viewBackgroundColor: appState.viewBackgroundColor,
				});
			}

			const selection = Object.keys(appState.selectedElementIds).sort();
			const selectionKey = selection.join(',');
			if (selectionKey !== lastSelectionKey) {
				lastSelectionKey = selectionKey;
				store.setSelection(selection);
			}

			const sidebarOpen = appState.openSidebar?.name === PRESENTATION_SIDEBAR_NAME;
			if (sidebarOpen !== usePresentationEditorStore.getState().sidebarOpen) {
				store.setSidebarOpen(sidebarOpen);
			}

			const { scrollX, scrollY, offsetLeft, offsetTop, width, height } = appState;
			const viewport = {
				scrollX,
				scrollY,
				offsetLeft,
				offsetTop,
				width,
				height,
				zoom: appState.zoom.value,
			};
			const viewportKey = Object.values(viewport).join(',');
			if (viewportKey !== lastViewportKey) {
				lastViewportKey = viewportKey;
				store.setViewport(viewport);
			}
		};

		const scheduleSync = () => {
			if (pendingFrame === null) pendingFrame = requestAnimationFrame(sync);
		};
		const unsubscribe = api.onChange(scheduleSync);
		scheduleSync();
		return () => {
			unsubscribe();
			if (pendingFrame !== null) cancelAnimationFrame(pendingFrame);
			store.setApi(null);
		};
	}, [api]);
}

function sceneVersionKey(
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
