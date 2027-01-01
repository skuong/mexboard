import { cubicBezier } from 'motion';
import type { SceneRect } from '../../model/deck';
import { fitRect, lerpRect, overviewRect, screenToScene } from './camera';
import type { EasedMotion } from './easing-curve';
import { fadeThroughBlack } from './fade-through-black';
import { STAGE_VIEW_VARIABLES } from './laser-position';

export type StageNodes = {
	viewport: HTMLElement;
	screen: HTMLElement;
	world: HTMLElement;
	laserOverlay: HTMLElement | null;
	blackCover: HTMLElement | null;
};

export type StageCamera = {
	jumpTo: (rect: SceneRect) => void;
	flyTo: (rect: SceneRect, motion: EasedMotion) => Promise<void>;
	zoomTo: (rect: SceneRect, motion: EasedMotion) => Promise<void>;
	fadeTo: (rect: SceneRect, motion: EasedMotion, whileDark: () => void) => Promise<void>;
	refresh: () => void;
	toScene: (point: { x: number; y: number }) => { x: number; y: number } | null;
};

export function createStageCamera(getNodes: () => StageNodes | null): StageCamera {
	let sceneRect: SceneRect | null = null;
	let screenRect: SceneRect | null = null;
	let latestMove = 0;
	let drawnScale = 1;

	const apply = (rect: SceneRect, { redrawn }: { redrawn: boolean }) => {
		const nodes = getNodes();
		if (!nodes) return;
		const size = { width: nodes.viewport.clientWidth, height: nodes.viewport.clientHeight };
		const fitted = fitRect(size, rect);
		const scale = fitted.width / rect.width;
		if (redrawn) {
			drawnScale = scale || 1;
			nodes.world.style.zoom = String(drawnScale);
		}
		Object.assign(nodes.screen.style, {
			left: `${fitted.x}px`,
			top: `${fitted.y}px`,
			width: `${fitted.width}px`,
			height: `${fitted.height}px`,
		});
		nodes.world.style.transform = `scale(${scale / drawnScale}) translate(${-rect.x}px, ${-rect.y}px)`;
		const laserStyle = nodes.laserOverlay?.style;
		laserStyle?.setProperty(STAGE_VIEW_VARIABLES.scale, String(scale));
		laserStyle?.setProperty(STAGE_VIEW_VARIABLES.left, `${rect.x}px`);
		laserStyle?.setProperty(STAGE_VIEW_VARIABLES.top, `${rect.y}px`);
		sceneRect = rect;
		screenRect = fitted;
	};

	const jumpTo = (rect: SceneRect) => {
		latestMove += 1;
		apply(rect, { redrawn: true });
	};

	const follow = (path: (progress: number) => SceneRect, durationMs: number) =>
		new Promise<void>((resolve) => {
			const thisMove = ++latestMove;
			const startedAt = performance.now();
			const tick = (now: number) => {
				if (thisMove !== latestMove) return resolve();
				const progress = Math.min((now - startedAt) / Math.max(durationMs, 1), 1);
				apply(path(progress), { redrawn: progress === 1 });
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

	const fadeTo = async (rect: SceneRect, motion: EasedMotion, whileDark: () => void) => {
		const thisMove = ++latestMove;
		const blackCover = getNodes()?.blackCover;
		if (!blackCover) return;
		await fadeThroughBlack(blackCover, motion, {
			isOvertaken: () => thisMove !== latestMove,
			whileDark: () => {
				whileDark();
				apply(rect, { redrawn: true });
			},
		});
	};

	const toScene = (point: { x: number; y: number }) =>
		sceneRect && screenRect ? screenToScene(point, screenRect, sceneRect) : null;

	const refresh = () => {
		if (sceneRect) apply(sceneRect, { redrawn: true });
	};

	return { jumpTo, flyTo, zoomTo, fadeTo, refresh, toScene };
}
