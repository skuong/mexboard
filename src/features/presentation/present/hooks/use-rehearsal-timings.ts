import { useEffect, useRef, useState } from 'react';
import { type RehearsalTimings, withTimeOnSlide } from '../../model/rehearsal-timings';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';

/** While rehearsing, how long each slide was shown, counted each time the slide changes or the deck ends. */
export function useRehearsalTimings(rehearsing: boolean): RehearsalTimings {
	const { position, ended } = usePresentationSessionStore((state) => state.shared);
	const [timings, setTimings] = useState<RehearsalTimings>({});
	// The slide showing and since when; no time counts while the end screen shows.
	const showing = useRef<{ slideIndex: number; since: number | null }>({
		slideIndex: 0,
		since: null,
	});

	useEffect(() => {
		if (!rehearsing) return;
		const now = Date.now();
		const { slideIndex, since } = showing.current;
		if (since !== null) setTimings((current) => withTimeOnSlide(current, slideIndex, since, now));
		showing.current = { slideIndex: position.slideIndex, since: ended ? null : now };
	}, [rehearsing, position.slideIndex, ended]);

	return timings;
}
