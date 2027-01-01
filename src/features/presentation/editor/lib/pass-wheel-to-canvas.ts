import type { WheelEvent as ReactWheelEvent } from 'react';

export function passWheelToCanvas({
	currentTarget,
	target,
	nativeEvent,
}: ReactWheelEvent<HTMLElement>) {
	const isInsideOpenedMenu = !currentTarget.contains(target as Node);
	if (isInsideOpenedMenu) return;

	document
		.querySelector('.excalidraw canvas.interactive')
		?.dispatchEvent(new WheelEvent('wheel', nativeEvent));
}
