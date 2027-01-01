import type { SceneRect } from '../../model/deck';
import type { MorphPair } from '../../model/morph-pairs';
import { type LayerBox, layerBox, placeBox } from './layer-box';

const SLIDE_MARKS = ['data-frame-id', 'data-step-id', 'data-morph-id'];

export type LayerPair = { from: LayerBox; to: LayerBox };

export function slideLayers(world: HTMLElement, frameId: string): LayerBox[] {
	const selector = `[data-frame-id="${CSS.escape(frameId)}"]`;
	return [...world.querySelectorAll<HTMLElement>(selector)].map(layerBox);
}

export function pairLayers(
	fromLayers: readonly LayerBox[],
	toLayers: readonly LayerBox[],
	pairs: readonly MorphPair[],
): LayerPair[] {
	const fromById = visibleLayersById(fromLayers);
	const toById = visibleLayersById(toLayers);
	return pairs.flatMap(({ fromId, toId }) => {
		const from = fromById.get(fromId);
		const to = toById.get(toId);
		return from && to ? [{ from, to }] : [];
	});
}

export const nodesOf = (pairs: readonly LayerPair[]): ReadonlySet<HTMLElement> =>
	new Set(pairs.flatMap(({ from, to }) => [from.node, to.node]));

export function copyLayer(overlay: HTMLElement, layer: LayerBox, rect: SceneRect): HTMLElement {
	const copy = layer.node.cloneNode(true) as HTMLElement;
	for (const mark of SLIDE_MARKS) copy.removeAttribute(mark);
	copy.className = '';
	copy.style.opacity = '0';
	copy.style.transformOrigin = '0 0';
	copy.querySelector('svg')?.setAttribute('preserveAspectRatio', 'none');
	placeBox(copy, rect);
	overlay.append(copy);
	return copy;
}

function visibleLayersById(layers: readonly LayerBox[]): ReadonlyMap<string, LayerBox> {
	return new Map(
		layers.flatMap((layer) => (layer.morphId && layer.opacity > 0 ? [[layer.morphId, layer]] : [])),
	);
}
