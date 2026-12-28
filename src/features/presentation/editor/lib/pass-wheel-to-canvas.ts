import type { WheelEvent as ReactWheelEvent } from 'react';

/**
 * Keeps panning and zooming going while the cursor is over something laid on the
 * canvas. Excalidraw ignores wheel events that don't land on the canvas itself.
 */
export function passWheelToCanvas({
	currentTarget,
	target,
	nativeEvent,
}: ReactWheelEvent<HTMLElement>) {
	// React also reports scrolling in a menu opened from here, though it sits elsewhere on the page.
	const isInsideOpenedMenu = !currentTarget.contains(target as Node);
	if (isInsideOpenedMenu) return;

	document
		.querySelector('.excalidraw canvas.interactive')
		?.dispatchEvent(new WheelEvent('wheel', nativeEvent));
}
