import { useEffect, useState } from 'react';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';

/** How long the dot stays after the pointer stops moving. */
const FADE_AFTER_MS = 1500;
/**
 * How long the dot takes to glide to a point from the phone remote: about the
 * time between two of its points, so it moves steadily instead of jumping.
 */
const GLIDE_MS = 80;
/** The dot's size on screen, whatever the slide's size in the scene. */
const DOT_SIZE_PX = 18;

/** The shared laser pointer, drawn in scene coordinates so every window shows it in place. */
export function LaserDot() {
	const laser = usePresentationSessionStore((state) => state.laser);
	const laserOn = usePresentationSessionStore((state) => state.shared.laserOn);
	const [stale, setStale] = useState(false);

	useEffect(() => {
		setStale(false);
		if (!laser) return;
		const timer = window.setTimeout(() => setStale(true), FADE_AFTER_MS);
		return () => window.clearTimeout(timer);
	}, [laser]);

	if (!laserOn || !laser) return null;
	const size = `calc(${DOT_SIZE_PX}px / var(--stage-scale, 1))`;
	return (
		<div
			className="pointer-events-none absolute rounded-full bg-red-500"
			style={{
				transition: laser.glides
					? `opacity 300ms, left ${GLIDE_MS}ms linear, top ${GLIDE_MS}ms linear`
					: 'opacity 300ms',
				left: laser.x,
				top: laser.y,
				width: size,
				height: size,
				opacity: stale ? 0 : 1,
				transform: 'translate(-50%, -50%)',
				boxShadow: `0 0 calc(16px / var(--stage-scale, 1)) calc(4px / var(--stage-scale, 1)) rgb(239 68 68 / 0.6)`,
			}}
		/>
	);
}
