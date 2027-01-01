import type { DeckSlide, SceneRect } from '../../model/deck';
import type { MorphPair } from '../../model/morph-pairs';
import { cssEasing, type EasedMotion } from './easing-curve';
import {
	type LayerBox,
	layerBox,
	looksTheSame,
	mapRect,
	placeBox,
	sharpBox,
	transformBetween,
} from './layer-box';

export type RunningMorph = { finished: Promise<void>; cancel: () => void };

type FoundPair = { from: LayerBox; to: LayerBox };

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
	const animations: Animation[] = [];
	const timing = { duration: durationMs, easing: cssEasing(curve) };
	const onNewSlide = (rect: SceneRect) => mapRect(rect, from.rect, to.rect);

	const fromLayers = slideLayers(world, from.frameId).filter((layer) => layer.opacity > 0);
	const toLayers = slideLayers(world, to.frameId);
	const fromById = byMorphId(fromLayers);
	const toById = byMorphId(toLayers.filter((layer) => layer.opacity > 0));
	const found = pairs.flatMap(({ fromId, toId }) => {
		const pair = { from: fromById.get(fromId), to: toById.get(toId) };
		return pair.from && pair.to ? [{ from: pair.from, to: pair.to }] : [];
	});
	const isStill = ({ from, to }: FoundPair) => looksTheSame(from, to, onNewSlide(from.rect));
	const moving = found.filter((pair) => !isStill(pair));
	const movingIds = morphIdsOf(moving);
	const stillIds = morphIdsOf(found.filter(isStill));

	for (const layer of fromLayers) {
		if (movingIds.has(layer.morphId) || stillIds.has(layer.morphId)) continue;
		const copy = copyLayer(overlay, layer, onNewSlide(layer.rect));
		animations.push(
			copy.animate(
				[{ opacity: layer.opacity }, { opacity: 0, offset: 0.6 }, { opacity: 0 }],
				timing,
			),
		);
	}
	for (const layer of toLayers) {
		if (stillIds.has(layer.morphId)) continue;
		const keyframes = movingIds.has(layer.morphId)
			? [{ opacity: 0 }, { opacity: 0 }]
			: [{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: layer.opacity }];
		animations.push(layer.node.animate(keyframes, timing));
	}
	for (const pair of moving) {
		const start = onNewSlide(pair.from.rect);
		const end = pair.to.rect;
		const leavingBox = sharpBox(start, end);
		const arrivingBox = sharpBox(end, start);
		const leaving = copyLayer(overlay, pair.from, leavingBox);
		const arriving = copyLayer(overlay, pair.to, arrivingBox);
		const fade = pair.from.opacity;
		animations.push(
			leaving.animate(
				[
					{ opacity: fade, transform: transformBetween(leavingBox, start) },
					{ opacity: fade, offset: 0.5 },
					{ opacity: 0, transform: transformBetween(leavingBox, end) },
				],
				timing,
			),
			arriving.animate(
				[
					{ opacity: 0, transform: transformBetween(arrivingBox, start) },
					{ opacity: pair.to.opacity, transform: transformBetween(arrivingBox, end) },
				],
				timing,
			),
		);
	}

	let ended = false;
	const end = () => {
		if (ended) return;
		ended = true;
		for (const animation of animations) animation.cancel();
		overlay.remove();
	};
	const finished = Promise.all(animations.map((animation) => animation.finished))
		.catch(() => undefined)
		.then(end);
	return { finished, cancel: end };
}

function slideLayers(world: HTMLElement, frameId: string): LayerBox[] {
	const selector = `[data-frame-id="${CSS.escape(frameId)}"]`;
	return [...world.querySelectorAll<HTMLElement>(selector)].map(layerBox);
}

const morphIdsOf = (pairs: readonly FoundPair[]) =>
	new Set(pairs.flatMap(({ from, to }) => [from.morphId, to.morphId]));

function byMorphId(layers: LayerBox[]) {
	return new Map(layers.flatMap((layer) => (layer.morphId ? [[layer.morphId, layer]] : [])));
}

function copyLayer(overlay: HTMLElement, layer: LayerBox, rect: SceneRect): HTMLElement {
	const copy = layer.node.cloneNode(true) as HTMLElement;
	for (const name of ['data-frame-id', 'data-step-id', 'data-morph-id']) copy.removeAttribute(name);
	copy.className = '';
	copy.style.opacity = '0';
	copy.style.transformOrigin = '0 0';
	copy.querySelector('svg')?.setAttribute('preserveAspectRatio', 'none');
	placeBox(copy, rect);
	overlay.append(copy);
	return copy;
}
