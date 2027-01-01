import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import { type DeckSlide, effectiveBuildStep } from '../../model/deck';

export type LayerPlan = {
	key: string;
	frameId: string;
	stepId: string | null;
	morphId: string | null;
	elementIds: string[];
};

export function planLayers(
	elements: readonly ExcalidrawElement[],
	slides: readonly DeckSlide[],
	morphingIds: ReadonlySet<string> = new Set(),
): LayerPlan[] {
	const slideIds = new Set(slides.map((slide) => slide.frameId));
	const byId = new Map(elements.map((element) => [element.id, element]));
	const onSlides = elements.filter(
		(element) => !element.isDeleted && element.frameId !== null && slideIds.has(element.frameId),
	);

	const layers: LayerPlan[] = [];
	const layerOfElement = new Map<string, LayerPlan>();
	for (const element of onSlides) {
		if (isBoundText(element, byId)) continue;
		const stepId = effectiveBuildStep(element, byId)?.id ?? null;
		const morphId = morphingIds.has(element.id) ? element.id : null;
		const last = layers[layers.length - 1];
		const frameId = element.frameId as string;
		const joinsLast =
			last && !morphId && !last.morphId && last.stepId === stepId && last.frameId === frameId;
		const layer: LayerPlan = joinsLast
			? last
			: { key: `layer-${layers.length}`, frameId, stepId, morphId, elementIds: [] };
		if (layer !== last) layers.push(layer);
		layer.elementIds.push(element.id);
		layerOfElement.set(element.id, layer);
	}

	for (const element of onSlides) {
		if (!isBoundText(element, byId) || element.type !== 'text' || !element.containerId) continue;
		const layer = layerOfElement.get(element.containerId);
		if (!layer) continue;
		const containerIndex = layer.elementIds.indexOf(element.containerId);
		layer.elementIds.splice(containerIndex + 1, 0, element.id);
	}
	return layers;
}

function isBoundText(element: ExcalidrawElement, byId: ReadonlyMap<string, ExcalidrawElement>) {
	return element.type === 'text' && !!element.containerId && byId.has(element.containerId);
}
