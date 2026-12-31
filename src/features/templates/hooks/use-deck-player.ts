import { useCallback, useEffect, useRef, useState } from 'react';
import { z } from 'zod';

type PlayerCommand = 'next' | 'previous';

const positionMessageSchema = z.object({
	type: z.literal('mexboard-deck:position'),
	slide: z.int(),
	slideCount: z.int(),
});

/**
 * Talks to a public deck's player page: sends it commands and keeps the slide
 * it reports. The frame is sandboxed, so its origin has no name and commands
 * go to "*"; they only move slides.
 */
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
		frameRef.current?.contentWindow?.postMessage({ type: 'mexboard-deck:command', command }, '*');
	}, []);

	return { frameRef, slide, sendCommand };
}
