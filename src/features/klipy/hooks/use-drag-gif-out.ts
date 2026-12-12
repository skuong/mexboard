import { startDrag } from '@crabnebula/tauri-plugin-drag';
import { type PointerEvent, useRef } from 'react';
import { commands } from '@/bindings';

/** How far (px) the pointer must move while pressed before it counts as a drag, not a click. */
const DRAG_DISTANCE = 5;

/**
 * Lets a GIF be dragged into another app. The file is only downloaded once a
 * drag actually starts, not on hover, so browsing the grid downloads nothing.
 *
 * Spread `pointerHandlers` on the element and check `wasDragged()` in its
 * click handler, so releasing after a drag doesn't also paste.
 */
export function useDragGifOut(fileUrl: string) {
	const pressedAt = useRef<{ x: number; y: number } | null>(null);
	const dragged = useRef(false);

	const pointerHandlers = {
		onPointerDown: (event: PointerEvent) => {
			if (event.button !== 0) return;
			pressedAt.current = { x: event.clientX, y: event.clientY };
			dragged.current = false;
		},
		onPointerMove: (event: PointerEvent) => {
			const origin = pressedAt.current;
			if (!origin) return;
			const distance = Math.hypot(event.clientX - origin.x, event.clientY - origin.y);
			if (distance < DRAG_DISTANCE) return;

			pressedAt.current = null;
			dragged.current = true;
			void dragFileOut(fileUrl);
		},
		onPointerUp: () => {
			pressedAt.current = null;
		},
		onPointerLeave: () => {
			pressedAt.current = null;
		},
	};

	return { pointerHandlers, wasDragged: () => dragged.current };
}

async function dragFileOut(fileUrl: string) {
	const media = await commands.downloadMediaToTemp(fileUrl);
	if (media.status === 'error') {
		console.error('[useDragGifOut] download failed:', media.error);
		return;
	}
	await startDrag({ item: [media.data.filePath], icon: media.data.iconPath });
}
