import { type RefObject, useEffect, useMemo, useRef } from 'react';
import type { SceneRect } from '../../model/deck';
import { easeInOutCubic, fitRect, lerpRect, screenToScene } from '../lib/camera';

export type StageElements = {
	viewport: RefObject<HTMLDivElement | null>;
	screen: RefObject<HTMLDivElement | null>;
	world: RefObject<HTMLDivElement | null>;
};

export type Camera = {
	jumpTo: (rect: SceneRect) => void;
	flyTo: (rect: SceneRect, durationMs: number) => Promise<void>;
	fadeTo: (rect: SceneRect, durationMs: number) => Promise<void>;
	/** Fits the current view again, such as after the window changes size. */
	refresh: () => void;
	/** A point relative to the viewport, in scene coordinates. */
	toScene: (point: { x: number; y: number }) => { x: number; y: number } | null;
};

/**
 * Points the stage at a part of the scene. The slide fills the viewport as far
 * as it fits, and the screen around it clips whatever lies outside the slide.
 */
export function useCamera({ viewport, screen, world }: StageElements): Camera {
	const sceneRect = useRef<SceneRect | null>(null);
	const screenRect = useRef<SceneRect | null>(null);
	// Each move bumps this, so a flight still running sees it was replaced and stops.
	const generation = useRef(0);

	const camera = useMemo<Camera>(() => {
		const apply = (rect: SceneRect) => {
			if (!viewport.current || !screen.current || !world.current) return;
			const size = { width: viewport.current.clientWidth, height: viewport.current.clientHeight };
			const fitted = fitRect(size, rect);
			const scale = fitted.width / rect.width;
			Object.assign(screen.current.style, {
				left: `${fitted.x}px`,
				top: `${fitted.y}px`,
				width: `${fitted.width}px`,
				height: `${fitted.height}px`,
			});
			world.current.style.transform = `scale(${scale}) translate(${-rect.x}px, ${-rect.y}px)`;
			world.current.style.setProperty('--stage-scale', String(scale));
			sceneRect.current = rect;
			screenRect.current = fitted;
		};
		const jumpTo = (rect: SceneRect) => {
			generation.current += 1;
			apply(rect);
		};
		const flyTo = (rect: SceneRect, durationMs: number) =>
			new Promise<void>((resolve) => {
				const run = ++generation.current;
				const from = sceneRect.current ?? rect;
				const startedAt = performance.now();
				const tick = (now: number) => {
					if (run !== generation.current) return resolve();
					const progress = Math.min((now - startedAt) / Math.max(durationMs, 1), 1);
					apply(lerpRect(from, rect, easeInOutCubic(progress)));
					if (progress < 1) requestAnimationFrame(tick);
					else resolve();
				};
				requestAnimationFrame(tick);
			});
		const fadeTo = async (rect: SceneRect, durationMs: number) => {
			const run = ++generation.current;
			const half = { duration: durationMs / 2, fill: 'forwards' as const };
			await screen.current?.animate([{ opacity: 1 }, { opacity: 0 }], half).finished;
			if (run === generation.current) apply(rect);
			await screen.current?.animate([{ opacity: 0 }, { opacity: 1 }], half).finished;
			for (const animation of screen.current?.getAnimations() ?? []) animation.cancel();
		};
		const toScene = (point: { x: number; y: number }) =>
			sceneRect.current && screenRect.current
				? screenToScene(point, screenRect.current, sceneRect.current)
				: null;
		const refresh = () => sceneRect.current && apply(sceneRect.current);
		return { jumpTo, flyTo, fadeTo, refresh, toScene };
	}, [viewport, screen, world]);

	useEffect(() => {
		if (!viewport.current) return;
		const observer = new ResizeObserver(camera.refresh);
		observer.observe(viewport.current);
		return () => observer.disconnect();
	}, [viewport, camera]);

	return camera;
}
