import { useCallback, useEffect, useRef, useState } from 'react';
import { z } from 'zod';

const SANDBOXED_FRAME_ORIGIN = '*';

type PlayerCommand = 'next' | 'previous';

const positionMessageSchema = z.object({
	type: z.literal('mexboard-deck:position'),
	slide: z.int(),
	slideCount: z.int(),
});

export function useDeckPlayer() {
	const frameRef = useRef<HTMLIFrameElement>(null);
	const [slide, setSlide] = useState(1);

	useEffect(() => {
		const readPosition = ({ source, data }: MessageEvent) => {
			if (source !== frameRef.current?.contentWindow) return;
			const message = positionMessageSchema.safeParse(data);
			if (message.success) setSlide(message.data.slide);
		};
		window.addEventListener('message', readPosition);
		return () => window.removeEventListener('message', readPosition);
	}, []);

	const sendCommand = useCallback((command: PlayerCommand) => {
		frameRef.current?.contentWindow?.postMessage(
			{ type: 'mexboard-deck:command', command },
			SANDBOXED_FRAME_ORIGIN,
		);
	}, []);

	return { frameRef, slide, sendCommand };
}
