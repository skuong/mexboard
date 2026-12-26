import type { AppState } from '@excalidraw/excalidraw/types';

/**
 * How often the slide tools see the scene while a stroke, drag, resize or
 * rotation is under way, or while someone writes notes. Seeing it every frame
 * made each of them redo its work on every pointer move or key, which slowed
 * drawing and typing down.
 */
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
