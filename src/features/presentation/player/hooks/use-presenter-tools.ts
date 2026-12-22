import { type PointerEvent, useRef } from 'react';
import type { SceneRect } from '../../model/deck';
import { zoomRectAround } from '../../model/zoom-rect';
import { presentationActions } from '../../present/lib/presentation-actions';
import type { InkStroke } from '../../present/lib/presentation-events';
import { usePresenterToolStore } from '../../present/stores/presenter-tool-store';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import type { StageCamera } from '../lib/stage-camera';

type Point = { x: number; y: number };

/** The pen draws lines for the room to see, and the zoom tool magnifies where it is pressed. */
export function usePresenterTools(
	camera: StageCamera,
	slideRect: SceneRect | undefined,
	enabled: boolean,
) {
	const tool = usePresenterToolStore((state) => state.tool);
	const drawing = useRef<InkStroke | null>(null);
	const active = enabled && tool !== null;

	const scenePoint = (event: PointerEvent<HTMLDivElement>): Point | null => {
		const bounds = event.currentTarget.getBoundingClientRect();
		return camera.toScene({ x: event.clientX - bounds.left, y: event.clientY - bounds.top });
	};

	const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
		const point = scenePoint(event);
		if (!point || !slideRect) return;
		event.stopPropagation();
		const { zoom, ink } = usePresentationSessionStore.getState().shared;
		if (tool === 'zoom')
			return presentationActions.setZoom(zoom ? null : zoomRectAround(point, slideRect));
		event.currentTarget.setPointerCapture(event.pointerId);
		drawing.current = { points: [[point.x, point.y]] };
		presentationActions.setInk([...ink, drawing.current]);
	};

	const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
		const stroke = drawing.current;
		const point = stroke && scenePoint(event);
		if (!stroke || !point) return;
		drawing.current = { points: [...stroke.points, [point.x, point.y]] };
		const ink = usePresentationSessionStore.getState().shared.ink;
		presentationActions.setInk([...ink.slice(0, -1), drawing.current]);
	};

	const onPointerUp = () => {
		drawing.current = null;
	};

	if (!active) return { handlers: {}, cursor: undefined };
	return {
		handlers: { onPointerDown, onPointerMove, onPointerUp },
		cursor: tool === 'pen' ? 'crosshair' : 'zoom-in',
	};
}
