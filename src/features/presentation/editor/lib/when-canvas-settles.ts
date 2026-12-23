import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';

/** Gives up waiting after this many frames, in case the sizes never match exactly. */
const MAX_FRAMES = 20;

/**
 * Runs the callback once Excalidraw knows the canvas's current size. When the
 * slide rail opens beside the canvas, Excalidraw notices the narrower canvas a
 * few frames later, and fitting a slide before then would use the old width.
 */
export function whenCanvasSettles(api: ExcalidrawImperativeAPI, callback: () => void) {
	let frames = 0;
	const check = () => {
		const shownWidth = document.querySelector('.excalidraw')?.clientWidth;
		if (shownWidth === api.getAppState().width || ++frames >= MAX_FRAMES) callback();
		else requestAnimationFrame(check);
	};
	// Wait a frame first, so the rail has had its chance to appear.
	requestAnimationFrame(() => requestAnimationFrame(check));
}
