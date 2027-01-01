import { useEffect, useState } from 'react';
import {
	type LaserPoint,
	usePresentationSessionStore,
} from '../../stores/presentation-session-store';
import { laserTransform } from '../lib/laser-position';

const TRAIL_MS = 220;
const TRAIL_DOTS = 8;
const DOT_SIZE_PX = 12;

export function LaserTrail({ colorFilter }: { colorFilter?: string }) {
	const laser = usePresentationSessionStore((state) => state.laser);
	const laserOn = usePresentationSessionStore((state) => state.shared.laserOn);
	const [trail, setTrail] = useState<LaserPoint[]>([]);

	useEffect(() => {
		if (!laser || laser.glides) return setTrail([]);
		setTrail((points) =>
			[...points.filter((point) => laser.at - point.at < TRAIL_MS), laser].slice(-TRAIL_DOTS),
		);
		const fade = window.setTimeout(() => setTrail([]), TRAIL_MS);
		return () => window.clearTimeout(fade);
	}, [laser]);

	if (!laserOn) return null;
	const behind = trail.slice(0, -1);
	return behind.map((point, index) => {
		const strength = (index + 1) / (behind.length + 1);
		const size = DOT_SIZE_PX * (0.5 + strength / 2);
		return (
			<div
				key={point.at}
				className="absolute top-0 left-0 rounded-full bg-red-500"
				style={{
					width: size,
					height: size,
					opacity: strength * 0.6,
					transform: laserTransform(point),
					filter: colorFilter,
				}}
			/>
		);
	});
}
