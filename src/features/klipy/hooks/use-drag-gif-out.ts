import { startDrag } from '@crabnebula/tauri-plugin-drag';
import { type PointerEvent, useRef } from 'react';
import { commands, type Gif } from '@/bindings';

const DRAG_DISTANCE_PX = 5;

export function useDragGifOut(gif: Gif) {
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
			if (distance < DRAG_DISTANCE_PX) return;

			pressedAt.current = null;
			dragged.current = true;
			void dragFileOut(gif);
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

async function dragFileOut(gif: Gif) {
	const media = await commands.downloadMedia(gif.fileUrl, gif.slug);
	if (media.status === 'error') {
		console.error('[useDragGifOut] download failed:', media.error);
		return;
	}
	await startDrag({ item: [media.data.filePath], icon: media.data.iconPath });
}
