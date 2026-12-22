import { useEffect, useRef, useState } from 'react';
import type { DeckSlide } from '../../model/deck';
import { playTimeMs } from '../../model/play-time';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';

/** Whether the room has seen everything move into place, so the next click won't cut anything short. */
export function useReadyLight(slides: readonly DeckSlide[]): boolean {
	const position = usePresentationSessionStore((state) => state.shared.position);
	const previous = useRef(position);
	const [ready, setReady] = useState(true);

	useEffect(() => {
		const waitMs = playTimeMs(slides, previous.current, position);
		previous.current = position;
		if (waitMs === 0) return setReady(true);
		setReady(false);
		const timer = window.setTimeout(() => setReady(true), waitMs);
		return () => window.clearTimeout(timer);
	}, [slides, position]);

	return ready;
}
