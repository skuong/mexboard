import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { measureCanvasOffsets } from './editor-ui-offsets';

/** Room kept clear at the bottom for the zoom, undo and help buttons. */
const FOOTER_CONTROLS_HEIGHT = 56;
/** A little space around the frame, so its name above it stays in view. */
const FRAME_BREATHING_ROOM = 0.94;
/** Small frames are shown no larger than twice their size. */
const MAX_FOCUS_ZOOM = 2;

/**
 * Glides the camera to fit a slide's frame in the part of the canvas that no
 * panel covers. It clears the selection instead of selecting the frame: a
 * selected frame opens Excalidraw's style panel over the slide, and the
 * selection would decide the current slide instead of the slide just picked.
 */
export function focusSlide(api: ExcalidrawImperativeAPI, frameId: string) {
	const frame = api.getSceneElements().find((element) => element.id === frameId);
	if (!frame) return;
	api.updateScene({ appState: { selectedElementIds: {} } });
	// Measure the panels on the next frame, once the style panel has closed.
	requestAnimationFrame(() => {
		const uiOffsets = measureCanvasOffsets(api.getAppState().width);
		api.scrollToContent(frame, {
			fitToViewport: true,
			viewportZoomFactor: FRAME_BREATHING_ROOM,
			maxZoom: MAX_FOCUS_ZOOM,
			animate: true,
			canvasOffsets: { ...uiOffsets, bottom: uiOffsets.bottom + FOOTER_CONTROLS_HEIGHT },
		});
	});
}
