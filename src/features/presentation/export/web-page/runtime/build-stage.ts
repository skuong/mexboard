import type { StageNodes } from '../../../player/lib/stage-camera';
import type { WebPageLayer } from '../web-page-deck';

/** Finds the stage the page was saved with and puts every picture of the deck in it. */
export function buildStage(layers: readonly WebPageLayer[]): StageNodes {
	const viewport = requireElement('stage');
	const screen = requireElement('screen');
	const world = requireElement('world');
	for (const layer of layers) world.append(layerElement(layer));
	return { viewport, screen, world };
}

function layerElement({ frameId, stepId, morphId, rect, markup }: WebPageLayer): HTMLElement {
	const element = document.createElement('div');
	element.dataset.frameId = frameId;
	if (morphId) element.dataset.morphId = morphId;
	if (stepId) {
		element.dataset.stepId = stepId;
		// Pictures that animate start hidden; playback shows them as the deck moves.
		element.style.opacity = '0';
	}
	Object.assign(element.style, {
		left: `${rect.x}px`,
		top: `${rect.y}px`,
		width: `${rect.width}px`,
		height: `${rect.height}px`,
	});
	// The markup is Excalidraw's own export of the drawing this page was saved from.
	element.innerHTML = markup;
	return element;
}

function requireElement(id: string): HTMLElement {
	const element = document.getElementById(id);
	if (!element) throw new Error(`The page is missing its #${id} element.`);
	return element;
}
