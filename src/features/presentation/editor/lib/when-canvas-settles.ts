import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';

const MAX_FRAMES_TO_WAIT = 20;

const onceSlideRailCanAppear = (callback: () => void) =>
	requestAnimationFrame(() => requestAnimationFrame(callback));

export function whenCanvasSettles(api: ExcalidrawImperativeAPI, callback: () => void) {
	let frames = 0;
	const check = () => {
		const shownWidth = document.querySelector('.excalidraw')?.clientWidth;
		if (shownWidth === api.getAppState().width || ++frames >= MAX_FRAMES_TO_WAIT) callback();
		else requestAnimationFrame(check);
	};
	onceSlideRailCanAppear(check);
}
