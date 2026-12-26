import { getNonDeletedElements } from '@excalidraw/excalidraw';
import type { AppState, ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { useEffect } from 'react';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { sceneVersionKey, viewportOf } from '../lib/scene-snapshot';
import { isMidEdit, SCENE_SYNC_WHILE_EDITING_MS } from '../lib/scene-sync-pace';
import { PRESENTATION_SIDEBAR_NAME } from '../lib/sidebar-name';

/**
 * Copies what the presentation tools need from the canvas into the store,
 * at most once per frame, and only the parts that changed. The scene itself
 * goes less often while someone draws, drags or writes notes.
 */
export function useSceneSync(api: ExcalidrawImperativeAPI | null) {
	useEffect(() => {
		const { setApi, setScene, setSelection, setSidebarOpen, setViewport } =
			usePresentationEditorStore.getState();
		setApi(api);
		if (!api) return;

		let pendingFrame: number | null = null;
		let laterSceneTimer: number | undefined;
		let lastSceneKey = '';
		let lastSceneSyncAt = 0;
		let lastSelectionKey = '';
		let lastViewportKey = '';

		const syncScene = (appState: AppState) => {
			const elements = api.getSceneElementsIncludingDeleted();
			const files = api.getFiles();
			const sceneKey = sceneVersionKey(elements, appState, files);
			if (sceneKey === lastSceneKey) return;
			const waitMs = isMidEdit(appState)
				? lastSceneSyncAt + SCENE_SYNC_WHILE_EDITING_MS - Date.now()
				: 0;
			if (waitMs > 0) {
				syncSceneLater(waitMs);
				return;
			}
			lastSceneKey = sceneKey;
			lastSceneSyncAt = Date.now();
			setScene({
				elements: getNonDeletedElements(elements),
				files,
				theme: appState.theme,
				viewBackgroundColor: appState.viewBackgroundColor,
			});
		};

		const syncSelection = (appState: AppState) => {
			const selection = Object.keys(appState.selectedElementIds).sort();
			const selectionKey = selection.join(',');
			if (selectionKey === lastSelectionKey) return;
			lastSelectionKey = selectionKey;
			setSelection(selection);
		};

		const syncSidebar = (appState: AppState) => {
			const sidebarOpen = appState.openSidebar?.name === PRESENTATION_SIDEBAR_NAME;
			if (sidebarOpen !== usePresentationEditorStore.getState().sidebarOpen) {
				setSidebarOpen(sidebarOpen);
			}
		};

		const syncViewport = (appState: AppState) => {
			const viewport = viewportOf(appState);
			const viewportKey = Object.values(viewport).join(',');
			if (viewportKey === lastViewportKey) return;
			lastViewportKey = viewportKey;
			setViewport(viewport);
		};

		const sync = () => {
			pendingFrame = null;
			const appState = api.getAppState();
			syncScene(appState);
			syncSelection(appState);
			syncSidebar(appState);
			syncViewport(appState);
		};
		const scheduleSync = () => {
			if (pendingFrame === null) pendingFrame = requestAnimationFrame(sync);
		};
		const syncSceneLater = (waitMs: number) => {
			if (laterSceneTimer !== undefined) return;
			laterSceneTimer = window.setTimeout(() => {
				laterSceneTimer = undefined;
				scheduleSync();
			}, waitMs);
		};

		const unsubscribe = api.onChange(scheduleSync);
		scheduleSync();
		return () => {
			unsubscribe();
			window.clearTimeout(laterSceneTimer);
			if (pendingFrame !== null) cancelAnimationFrame(pendingFrame);
			setApi(null);
		};
	}, [api]);
}
