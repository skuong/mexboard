import { useEffect, useState } from 'react';
import {
	type LaserPoint,
	usePresentationSessionStore,
} from '../../stores/presentation-session-store';

const FADE_AFTER_MS = 1500;
/**
 * How long the dot takes to glide to a point from the phone remote: about the
 * time between two of its points, so it moves steadily instead of jumping.
 */
const GLIDE_MS = 80;

/** Drawn beside the slide instead of in it, so moving the dot doesn't draw the slide again. */
export function LaserDot({ colorFilter }: { colorFilter?: string }) {
	const laser = usePresentationSessionStore((state) => state.laser);
	const laserOn = usePresentationSessionStore((state) => state.shared.laserOn);
	const [fadedPoint, setFadedPoint] = useState<LaserPoint | null>(null);

	useEffect(() => {
		const timer = window.setTimeout(() => setFadedPoint(laser), FADE_AFTER_MS);
		return () => window.clearTimeout(timer);
	}, [laser]);

	if (!laser) return null;
	const faded = laser === fadedPoint;
	const x = `calc((${laser.x}px - var(--stage-left)) * var(--stage-scale))`;
	const y = `calc((${laser.y}px - var(--stage-top)) * var(--stage-scale))`;
	return (
		<div
			data-testid="laser-dot"
			className="pointer-events-none absolute top-0 left-0 size-4.5 rounded-full bg-red-500 shadow-[0_0_16px_4px] shadow-red-500/60 will-change-transform"
			style={{
				transition: transitionOf(laser, faded),
				transform: `translate(${x}, ${y}) translate(-50%, -50%)`,
				filter: colorFilter,
				opacity: laserOn && !faded ? 1 : 0,
			}}
		/>
	);
}

function transitionOf(laser: LaserPoint, faded: boolean) {
	if (faded) return 'opacity 300ms';
	return laser.glides ? `transform ${GLIDE_MS}ms linear` : undefined;
}
