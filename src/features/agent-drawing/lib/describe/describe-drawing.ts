import { getNonDeletedElements } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { DrawingView_Deserialize, ElementView_Deserialize } from '@/bindings';
import { buildDeck, isFrameElement } from '@/features/presentation/model/deck';
import { drawingRevision } from '../drawing-revision';
import type { DrawingScene } from '../scene/drawing-scene';
import { describeSlide } from './describe-slide';

/** The drawing as slides and their text, and every element when asked for. */
export function describeDrawing(
	scene: DrawingScene,
	includeElements: boolean,
): DrawingView_Deserialize {
	const visible = getNonDeletedElements(scene.elements);
	const byId = new Map(visible.map((element) => [element.id, element]));
	const deck = buildDeck(scene.elements);
	const slideNumbers = new Map(deck.map((slide, index) => [slide.frameId, index + 1]));
	const outside = visible.filter((element) => !element.frameId && !isFrameElement(element));
	return {
		drawing: scene.fileName,
		revision: drawingRevision(scene.elements),
		openInWindow: scene.openInWindow,
		slides: deck.map((slide, index) => describeSlide(slide, index + 1, byId)),
		elementsOutsideSlides: outside.length,
		elements: includeElements ? visible.map((element) => elementView(element, slideNumbers)) : null,
	};
}

function elementView(
	element: ExcalidrawElement,
	slideNumbers: ReadonlyMap<string, number>,
): ElementView_Deserialize {
	const frameId = isFrameElement(element) ? element.id : element.frameId;
	return {
		id: element.id,
		kind: element.type,
		text: element.type === 'text' ? element.originalText || element.text : null,
		slide: frameId ? (slideNumbers.get(frameId) ?? null) : null,
		x: Math.round(element.x),
		y: Math.round(element.y),
		width: Math.round(element.width),
		height: Math.round(element.height),
	};
}
