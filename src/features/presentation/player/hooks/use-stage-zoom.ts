import { useEffect, useRef } from 'react';
import type { SceneRect } from '../../model/deck';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import type { StageCamera } from '../lib/stage-camera';

const ZOOM_GLIDE_MS = 380;

/**
 * Glides the camera into the part of the slide the presenter zoomed into, and
 * back out to the whole slide. Moving to another click also zooms out, but
 * then the playback moves the camera, so this leaves it alone.
 */
export function useStageZoom(
	camera: StageCamera,
	slideRect: SceneRect | undefined,
	enabled: boolean,
) {
	const zoom = usePresentationSessionStore((state) => state.shared.zoom);
	const position = usePresentationSessionStore((state) => state.shared.position);
	const zoomedAt = useRef<typeof position | null>(null);

	useEffect(() => {
		if (!enabled || !slideRect) return;
		if (zoom) {
			zoomedAt.current = position;
			void camera.flyTo(zoom, ZOOM_GLIDE_MS);
			return;
		}
		const stillThere = zoomedAt.current === position;
		zoomedAt.current = null;
		if (stillThere) void camera.flyTo(slideRect, ZOOM_GLIDE_MS);
	}, [camera, enabled, position, slideRect, zoom]);
}
