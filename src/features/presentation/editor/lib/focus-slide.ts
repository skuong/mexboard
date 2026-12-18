import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';

/** Selects a slide's frame and fits it into view. */
export function focusSlide(api: ExcalidrawImperativeAPI, frameId: string) {
	const frame = api.getSceneElements().find((element) => element.id === frameId);
	if (!frame) return;
	api.updateScene({ appState: { selectedElementIds: { [frameId]: true } } });
	api.scrollToContent(frame, { fitToContent: true, animate: true });
}
