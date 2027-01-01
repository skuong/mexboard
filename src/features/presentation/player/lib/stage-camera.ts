import { cubicBezier } from 'motion';
import type { SceneRect } from '../../model/deck';
import { fitRect, lerpRect, overviewRect, screenToScene } from './camera';
import { cssEasing, type EasedMotion } from './easing-curve';

export type StageNodes = {
	viewport: HTMLElement;
	screen: HTMLElement;
	world: HTMLElement;
};

export type StageCamera = {
	jumpTo: (rect: SceneRect) => void;
	flyTo: (rect: SceneRect, motion: EasedMotion) => Promise<void>;
	zoomTo: (rect: SceneRect, motion: EasedMotion) => Promise<void>;
	fadeTo: (rect: SceneRect, motion: EasedMotion) => Promise<void>;
	refresh: () => void;
	toScene: (point: { x: number; y: number }) => { x: number; y: number } | null;
};

export function createStageCamera(getNodes: () => StageNodes | null): StageCamera {
	let sceneRect: SceneRect | null = null;
	let screenRect: SceneRect | null = null;
	let latestMove = 0;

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
		nodes.screen.style.setProperty('--stage-scale', String(scale));
		nodes.screen.style.setProperty('--stage-left', `${rect.x}px`);
		nodes.screen.style.setProperty('--stage-top', `${rect.y}px`);
		sceneRect = rect;
		screenRect = fitted;
	};

	const jumpTo = (rect: SceneRect) => {
		latestMove += 1;
		apply(rect);
	};

	const follow = (path: (progress: number) => SceneRect, durationMs: number) =>
		new Promise<void>((resolve) => {
			const thisMove = ++latestMove;
			const startedAt = performance.now();
			const tick = (now: number) => {
				if (thisMove !== latestMove) return resolve();
				const progress = Math.min((now - startedAt) / Math.max(durationMs, 1), 1);
				apply(path(progress));
				if (progress < 1) requestAnimationFrame(tick);
				else resolve();
			};
			requestAnimationFrame(tick);
		});

	const flyTo = (rect: SceneRect, { durationMs, curve }: EasedMotion) => {
		const from = sceneRect ?? rect;
		const ease = cubicBezier(...curve);
		return follow((progress) => lerpRect(from, rect, ease(progress)), durationMs);
	};

	const zoomTo = (rect: SceneRect, { durationMs, curve }: EasedMotion) => {
		const from = sceneRect ?? rect;
		const ease = cubicBezier(...curve);
		const overview = overviewRect(from, rect);
		return follow((progress) => {
			if (progress < 0.5) return lerpRect(from, overview, ease(progress * 2));
			return lerpRect(overview, rect, ease(progress * 2 - 1));
		}, durationMs);
	};

	const fadeTo = async (rect: SceneRect, { durationMs, curve }: EasedMotion) => {
		const thisMove = ++latestMove;
		const screen = getNodes()?.screen;
		const half = {
			duration: durationMs / 2,
			easing: cssEasing(curve),
			fill: 'forwards' as const,
		};
		await screen?.animate([{ opacity: 1 }, { opacity: 0 }], half).finished;
		if (thisMove === latestMove) apply(rect);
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
