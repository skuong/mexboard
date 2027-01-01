import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { readMorphKey, withMorphKey } from '../../model/morph-key';
import { updateCustomData } from './update-custom-data';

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
