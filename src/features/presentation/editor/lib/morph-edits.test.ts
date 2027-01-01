import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { expect, it, vi } from 'vitest';
import { MORPH_KEY, readMorphKey } from '../../model/morph-key';
import { element } from '../../model/testing/scene-fixtures';
import { pairForMorph } from './morph-edits';

vi.mock('@excalidraw/excalidraw', () => ({
	CaptureUpdateAction: { IMMEDIATELY: 'IMMEDIATELY' },
	newElementWith: (shape: ExcalidrawElement, changes: Partial<ExcalidrawElement>) => ({
		...shape,
		...changes,
	}),
}));

it('pairs the copies of a shape on later slides along with the shape itself', () => {
	let scene = [
		element('sun'),
		element('star'),
		element('star-on-slide-3', { customData: { [MORPH_KEY]: 'star' } }),
		element('moon'),
	];
	const api = {
		getSceneElementsIncludingDeleted: () => scene,
		updateScene: ({ elements }: { elements: ExcalidrawElement[] }) => {
			scene = elements;
		},
	} as unknown as ExcalidrawImperativeAPI;

	pairForMorph(api, scene[0], scene[1]);

	expect(scene.map(readMorphKey)).toEqual(['sun', 'sun', 'sun', 'moon']);
});
