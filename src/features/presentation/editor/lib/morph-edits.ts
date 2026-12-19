import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { readMorphKey, withMorphKey } from '../../model/morph-key';
import { updateCustomData } from './update-custom-data';

/**
 * Pairs two shapes for Morph by giving the later shape the earlier one's morph
 * name. Every other shape that shared the later shape's name takes the new one
 * too, so copies of it on further slides still pair with it.
 */
export function pairForMorph(
	api: ExcalidrawImperativeAPI,
	earlier: ExcalidrawElement,
	later: ExcalidrawElement,
) {
	const name = readMorphKey(earlier);
	const oldName = readMorphKey(later);
	if (name === oldName) return;
	updateCustomData(
		api,
		(element) => readMorphKey(element) === oldName,
		(element) => withMorphKey(element, name),
	);
}
