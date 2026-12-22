import { useEffect, useState } from 'react';
import {
	type LaserPoint,
	usePresentationSessionStore,
} from '../../stores/presentation-session-store';

/** How far back the trail reaches, and how many dots it keeps at most. */
const TRAIL_MS = 220;
const TRAIL_DOTS = 8;
const DOT_SIZE_PX = 12;

/** Fading dots behind the laser as it moves, so the room can follow a quick gesture. */
export function LaserTrail() {
	const laser = usePresentationSessionStore((state) => state.laser);
	const laserOn = usePresentationSessionStore((state) => state.shared.laserOn);
	const [trail, setTrail] = useState<LaserPoint[]>([]);

	useEffect(() => {
		// Points from the phone remote glide on their own, so they leave no trail.
		if (!laser || laser.glides) return setTrail([]);
		setTrail((points) =>
			[...points.filter((point) => laser.at - point.at < TRAIL_MS), laser].slice(-TRAIL_DOTS),
		);
		const fade = window.setTimeout(() => setTrail([]), TRAIL_MS);
		return () => window.clearTimeout(fade);
	}, [laser]);

	if (!laserOn) return null;
	// The newest point is the laser dot itself, drawn by LaserDot.
	const behind = trail.slice(0, -1);
	return behind.map((point, index) => {
		const strength = (index + 1) / (behind.length + 1);
		const size = `calc(${DOT_SIZE_PX * (0.5 + strength / 2)}px / var(--stage-scale, 1))`;
		return (
			<div
				key={point.at}
				className="pointer-events-none absolute rounded-full bg-red-500"
				style={{
					left: point.x,
					top: point.y,
					width: size,
					height: size,
					opacity: strength * 0.6,
					transform: 'translate(-50%, -50%)',
				}}
			/>
		);
	});
}
