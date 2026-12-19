import type { PointerEvent } from 'react';
import { presentationActions } from '../../present/lib/presentation-actions';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import type { StageCamera } from '../lib/stage-camera';

/**
 * While the laser is on, turns mouse moves over the stage into laser points
 * for this window and the others.
 */
export function useLaserPointer(camera: StageCamera, enabled: boolean) {
	const laserOn = usePresentationSessionStore((state) => state.shared.laserOn);
	const active = enabled && laserOn;

	const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
		if (!active) return;
		const bounds = event.currentTarget.getBoundingClientRect();
		const point = camera.toScene({ x: event.clientX - bounds.left, y: event.clientY - bounds.top });
		if (point) presentationActions.pointLaser(point);
	};

	return { onPointerMove: active ? onPointerMove : undefined, hidesCursor: active };
}
