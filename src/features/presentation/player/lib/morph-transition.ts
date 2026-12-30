import type { DeckSlide, SceneRect } from '../../model/deck';
import type { MorphPair } from '../../model/morph-pairs';
import { cssEasing, type EasedMotion } from './easing-curve';
import {
	type LayerBox,
	layerBox,
	mapRect,
	placeBox,
	sharpBox,
	transformBetween,
} from './layer-box';

/** A morph that is playing; `cancel` ends it at once, leaving the new slide as it settled. */
export type RunningMorph = { finished: Promise<void>; cancel: () => void };

/**
 * Turns the slide before into the slide that arrives. The camera is already on
 * the new slide; copies of the old slide's layers are laid over it where they
 * sat on screen. Paired shapes move and resize into place while they
 * cross-fade, the old slide's other shapes fade out and the new ones fade in.
 */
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
	const moving = pairs.flatMap(({ fromId, toId }) => {
		const pair = { from: fromById.get(fromId), to: toById.get(toId) };
		return pair.from && pair.to ? [{ from: pair.from, to: pair.to }] : [];
	});
	const movingIds = new Set(moving.flatMap(({ from, to }) => [from.morphId, to.morphId]));

	for (const layer of fromLayers) {
		if (layer.morphId && movingIds.has(layer.morphId)) continue;
		const copy = copyLayer(overlay, layer, onNewSlide(layer.rect));
		animations.push(
			copy.animate(
				[{ opacity: layer.opacity }, { opacity: 0, offset: 0.6 }, { opacity: 0 }],
				timing,
			),
		);
	}
	for (const layer of toLayers) {
		const arrives = layer.morphId && movingIds.has(layer.morphId);
		const keyframes = arrives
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

function byMorphId(layers: LayerBox[]) {
	return new Map(layers.flatMap((layer) => (layer.morphId ? [[layer.morphId, layer]] : [])));
}

/** A copy of a layer's picture that playback can't mistake for the layer itself. */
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
