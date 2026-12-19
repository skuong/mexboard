import type { SceneRect } from '../../model/deck';
import { easeInOutCubic, fitRect, lerpRect, overviewRect, screenToScene } from './camera';

/** The three boxes a stage is built from, outermost first. */
export type StageNodes = {
	/** The whole area the stage may use; letterboxing fills what the slide leaves. */
	viewport: HTMLElement;
	/** The slide's box on screen; it clips whatever lies outside the slide. */
	screen: HTMLElement;
	/** Holds the layers in scene coordinates; the camera scales and moves it. */
	world: HTMLElement;
};

export type StageCamera = {
	jumpTo: (rect: SceneRect) => void;
	flyTo: (rect: SceneRect, durationMs: number) => Promise<void>;
	/** Pulls back until both slides show, then moves in on the new one. */
	zoomTo: (rect: SceneRect, durationMs: number) => Promise<void>;
	fadeTo: (rect: SceneRect, durationMs: number) => Promise<void>;
	/** Fits the current view again, such as after the window changes size. */
	refresh: () => void;
	/** A point relative to the viewport, in scene coordinates. */
	toScene: (point: { x: number; y: number }) => { x: number; y: number } | null;
};

/**
 * Points a stage at a part of the scene. The slide fills the viewport as far
 * as it fits. Works on plain DOM nodes, so the app and an exported web page
 * share it; `getNodes` returns null while the stage isn't mounted.
 */
export function createStageCamera(getNodes: () => StageNodes | null): StageCamera {
	let sceneRect: SceneRect | null = null;
	let screenRect: SceneRect | null = null;
	// Each move bumps this, so a flight still running sees it was replaced and stops.
	let generation = 0;

	const apply = (rect: SceneRect) => {
		const nodes = getNodes();
		if (!nodes) return;
		const size = { width: nodes.viewport.clientWidth, height: nodes.viewport.clientHeight };
		const fitted = fitRect(size, rect);
		const scale = fitted.width / rect.width;
		Object.assign(nodes.screen.style, {
			left: `${fitted.x}px`,
			top: `${fitted.y}px`,
			width: `${fitted.width}px`,
			height: `${fitted.height}px`,
		});
		nodes.world.style.transform = `scale(${scale}) translate(${-rect.x}px, ${-rect.y}px)`;
		nodes.world.style.setProperty('--stage-scale', String(scale));
		sceneRect = rect;
		screenRect = fitted;
	};

	const jumpTo = (rect: SceneRect) => {
		generation += 1;
		apply(rect);
	};

	/** Moves the view along `path`, which gives the rect for each moment from 0 to 1. */
	const follow = (path: (progress: number) => SceneRect, durationMs: number) =>
		new Promise<void>((resolve) => {
			const run = ++generation;
			const startedAt = performance.now();
			const tick = (now: number) => {
				if (run !== generation) return resolve();
				const progress = Math.min((now - startedAt) / Math.max(durationMs, 1), 1);
				apply(path(progress));
				if (progress < 1) requestAnimationFrame(tick);
				else resolve();
			};
			requestAnimationFrame(tick);
		});

	const flyTo = (rect: SceneRect, durationMs: number) => {
		const from = sceneRect ?? rect;
		return follow((progress) => lerpRect(from, rect, easeInOutCubic(progress)), durationMs);
	};

	const zoomTo = (rect: SceneRect, durationMs: number) => {
		const from = sceneRect ?? rect;
		const overview = overviewRect(from, rect);
		return follow((progress) => {
			if (progress < 0.5) return lerpRect(from, overview, easeInOutCubic(progress * 2));
			return lerpRect(overview, rect, easeInOutCubic(progress * 2 - 1));
		}, durationMs);
	};

	const fadeTo = async (rect: SceneRect, durationMs: number) => {
		const run = ++generation;
		const screen = getNodes()?.screen;
		const half = { duration: durationMs / 2, fill: 'forwards' as const };
		await screen?.animate([{ opacity: 1 }, { opacity: 0 }], half).finished;
		if (run === generation) apply(rect);
		await screen?.animate([{ opacity: 0 }, { opacity: 1 }], half).finished;
		for (const animation of screen?.getAnimations() ?? []) animation.cancel();
	};

	const toScene = (point: { x: number; y: number }) =>
		sceneRect && screenRect ? screenToScene(point, screenRect, sceneRect) : null;

	const refresh = () => {
		if (sceneRect) apply(sceneRect);
	};

	return { jumpTo, flyTo, zoomTo, fadeTo, refresh, toScene };
}
