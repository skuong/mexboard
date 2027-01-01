import type { AppState } from '@excalidraw/excalidraw/types';

export const SCENE_SYNC_WHILE_EDITING_MS = 150;

export const isMidEdit = (appState: AppState) => isMidGesture(appState) || isWritingNotes();

const isWritingNotes = () => document.activeElement?.classList.contains('notes-content') ?? false;

export function isMidGesture(appState: AppState): boolean {
	return (
		appState.newElement !== null ||
		appState.selectedElementsAreBeingDragged ||
		appState.isResizing ||
		appState.isRotating
	);
}
