import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { measureCanvasOffsets } from './editor-ui-offsets';

const FOOTER_CONTROLS_HEIGHT = 56;
const FRAME_BREATHING_ROOM = 0.94;
const MAX_FOCUS_ZOOM = 2;

const onceStylePanelHasClosed = (callback: () => void) => requestAnimationFrame(callback);

export function focusSlide(api: ExcalidrawImperativeAPI, frameId: string) {
	const frame = api.getSceneElements().find((element) => element.id === frameId);
	if (!frame) return;
	api.updateScene({ appState: { selectedElementIds: {} } });
	onceStylePanelHasClosed(() => {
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
