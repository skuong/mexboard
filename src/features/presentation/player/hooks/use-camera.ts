import { type RefObject, useEffect, useMemo } from 'react';
import { createStageCamera, type StageCamera } from '../lib/stage-camera';

export type StageRefs = {
	viewport: RefObject<HTMLDivElement | null>;
	screen: RefObject<HTMLDivElement | null>;
	world: RefObject<HTMLDivElement | null>;
};

/** A camera for a stage rendered by React, fitted again whenever the stage changes size. */
export function useCamera({ viewport, screen, world }: StageRefs): StageCamera {
	const camera = useMemo(
		() =>
			createStageCamera(() =>
				viewport.current && screen.current && world.current
					? { viewport: viewport.current, screen: screen.current, world: world.current }
					: null,
			),
		[viewport, screen, world],
	);

	useEffect(() => {
		if (!viewport.current) return;
		const observer = new ResizeObserver(camera.refresh);
		observer.observe(viewport.current);
		return () => observer.disconnect();
	}, [viewport, camera]);

	return camera;
}
