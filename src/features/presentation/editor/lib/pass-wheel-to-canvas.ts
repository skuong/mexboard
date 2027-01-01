import type { WheelEvent as ReactWheelEvent } from 'react';

const FRAME_TITLE_SELECTOR = '[id*="-frame-name-"]';

const panOrZoomCanvas = (wheelEvent: WheelEvent) =>
	document
		.querySelector('.excalidraw canvas.interactive')
		?.dispatchEvent(new WheelEvent('wheel', wheelEvent));

export function passWheelToCanvas({
	currentTarget,
	target,
	nativeEvent,
}: ReactWheelEvent<HTMLElement>) {
	const isInsideOpenedMenu = !currentTarget.contains(target as Node);
	if (!isInsideOpenedMenu) panOrZoomCanvas(nativeEvent);
}

export function passFrameTitleWheelToCanvas({ target, nativeEvent }: ReactWheelEvent<HTMLElement>) {
	const isOverFrameTitle = (target as Element).closest(FRAME_TITLE_SELECTOR) !== null;
	if (isOverFrameTitle) panOrZoomCanvas(nativeEvent);
}
