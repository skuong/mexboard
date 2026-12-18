import { emit } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import type { PointerEvent } from 'react';
import { type LaserMessage, PresentationEvent } from '../../present/lib/presentation-events';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import type { StageCamera } from '../lib/stage-camera';

/**
 * While the laser is on, turns mouse moves over the stage into laser points
 * for this window and the others.
 */
export function useLaserPointer(camera: StageCamera, enabled: boolean) {
	const laserOn = usePresentationSessionStore((state) => state.shared.laserOn);
	const setLaser = usePresentationSessionStore((state) => state.setLaser);
	const active = enabled && laserOn;

	const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
		if (!active) return;
		const bounds = event.currentTarget.getBoundingClientRect();
		const point = camera.toScene({ x: event.clientX - bounds.left, y: event.clientY - bounds.top });
		if (!point) return;
		setLaser({ ...point, at: Date.now() });
		const message: LaserMessage = { from: getCurrentWindow().label, ...point };
		void emit(PresentationEvent.laser, message);
	};

	return { onPointerMove: active ? onPointerMove : undefined, hidesCursor: active };
}
