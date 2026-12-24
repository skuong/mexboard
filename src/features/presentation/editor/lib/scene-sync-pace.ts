import type { AppState } from '@excalidraw/excalidraw/types';

/**
 * How often the slide tools see the scene while a stroke, drag, resize or
 * rotation is under way. Seeing it every frame made each of them redo its
 * work on every pointer move, which slowed drawing down.
 */
export const SCENE_SYNC_MID_GESTURE_MS = 150;

/** Whether Excalidraw is in the middle of a stroke, drag, resize or rotation. */
export function isMidGesture(appState: AppState): boolean {
	return (
		appState.newElement !== null ||
		appState.selectedElementsAreBeingDragged ||
		appState.isResizing ||
		appState.isRotating
	);
}
