import type { LibraryItem } from '@excalidraw/excalidraw/types';
import { describe, expect, it } from 'vitest';
import { itemsNotInLibrary } from './items-not-in-library';

const item = (id: string, ...shapeIds: string[]) =>
	({ id, elements: shapeIds.map((shapeId) => ({ id: shapeId })) }) as unknown as LibraryItem;

describe('itemsNotInLibrary', () => {
	it('knows an item again when only its own id changed', () => {
		const library = [item('first-read', 'line', 'box')];
		const readAgain = [item('second-read', 'line', 'box'), item('new', 'line')];
		expect(itemsNotInLibrary(library, readAgain)).toEqual([item('new', 'line')]);
	});
});
