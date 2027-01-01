import { useEffect, useState } from 'react';
import {
	type LaserPoint,
	usePresentationSessionStore,
} from '../../stores/presentation-session-store';
import { laserTransform } from '../lib/laser-position';

const FADE_AFTER_MS = 1500;
const GLIDE_MS = 80;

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
	return (
		<div
			data-testid="laser-dot"
			className="pointer-events-none absolute top-0 left-0 size-4.5 rounded-full bg-red-500 shadow-[0_0_16px_4px] shadow-red-500/60 will-change-transform"
			style={{
				transition: transitionOf(laser, faded),
				transform: laserTransform(laser),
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
