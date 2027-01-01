import type { DeckSlide, SceneRect } from '../../model/deck';
import type { MorphPair } from '../../model/morph-pairs';
import { cssEasing, type EasedMotion } from './easing-curve';
import { type LayerBox, looksTheSame, mapRect, sharpBox, transformBetween } from './layer-box';
import { copyLayer, type LayerPair, nodesOf, pairLayers, slideLayers } from './morph-layers';

export type RunningMorph = { finished: Promise<void>; cancel: () => void };

type MorphStage = {
	overlay: HTMLElement;
	timing: KeyframeAnimationOptions;
	onNewSlide: (rect: SceneRect) => SceneRect;
};

export function playMorph(
	world: HTMLElement,
	from: DeckSlide,
	to: DeckSlide,
	pairs: readonly MorphPair[],
	{ durationMs, curve }: EasedMotion,
): RunningMorph {
	const overlay = world.ownerDocument.createElement('div');
	overlay.style.pointerEvents = 'none';
	world.append(overlay);
	const stage: MorphStage = {
		overlay,
		timing: { duration: durationMs, easing: cssEasing(curve) },
		onNewSlide: (rect) => mapRect(rect, from.rect, to.rect),
	};

	const fromLayers = slideLayers(world, from.frameId).filter(({ opacity }) => opacity > 0);
	const toLayers = slideLayers(world, to.frameId);
	const layerPairs = pairLayers(fromLayers, toLayers, pairs);
	const isStill = (pair: LayerPair) =>
		looksTheSame(pair.from, pair.to, stage.onNewSlide(pair.from.rect));
	const movingPairs = layerPairs.filter((pair) => !isStill(pair));
	const pairedNodes = nodesOf(layerPairs);
	const isAlone = ({ node }: LayerBox) => !pairedNodes.has(node);

	return runTogether(overlay, [
		...fromLayers.filter(isAlone).map((layer) => fadeOut(layer, stage)),
		...toLayers.filter(isAlone).map((layer) => fadeIn(layer, stage)),
		...movingPairs.map(({ to: layer }) => hideUntilTheEnd(layer, stage)),
		...movingPairs.flatMap((pair) => move(pair, stage)),
	]);
}

function fadeOut(layer: LayerBox, { overlay, timing, onNewSlide }: MorphStage): Animation {
	const copy = copyLayer(overlay, layer, onNewSlide(layer.rect));
	return copy.animate(
		[{ opacity: layer.opacity }, { opacity: 0, offset: 0.6 }, { opacity: 0 }],
		timing,
	);
}

function fadeIn({ node, opacity }: LayerBox, { timing }: MorphStage): Animation {
	return node.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity }], timing);
}

function hideUntilTheEnd({ node }: LayerBox, { timing }: MorphStage): Animation {
	return node.animate([{ opacity: 0 }, { opacity: 0 }], timing);
}

function move({ from, to }: LayerPair, { overlay, timing, onNewSlide }: MorphStage): Animation[] {
	const start = onNewSlide(from.rect);
	const end = to.rect;
	const leavingBox = sharpBox(start, end);
	const arrivingBox = sharpBox(end, start);
	return [
		copyLayer(overlay, from, leavingBox).animate(
			[
				{ opacity: from.opacity, transform: transformBetween(leavingBox, start) },
				{ opacity: from.opacity, offset: 0.5 },
				{ opacity: 0, transform: transformBetween(leavingBox, end) },
			],
			timing,
		),
		copyLayer(overlay, to, arrivingBox).animate(
			[
				{ opacity: 0, transform: transformBetween(arrivingBox, start) },
				{ opacity: to.opacity, transform: transformBetween(arrivingBox, end) },
			],
			timing,
		),
	];
}

function runTogether(overlay: HTMLElement, animations: readonly Animation[]): RunningMorph {
	let hasEnded = false;
	const end = () => {
		if (hasEnded) return;
		hasEnded = true;
		for (const animation of animations) animation.cancel();
		overlay.remove();
	};
	const finished = Promise.all(animations.map((animation) => animation.finished))
		.catch(() => undefined)
		.then(end);
	return { finished, cancel: end };
}
