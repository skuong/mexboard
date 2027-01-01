import type { LibraryItems } from '@excalidraw/excalidraw/types';
import { describe, expect, it } from 'vitest';
import { findLibraryEntry, toLibraryEntries } from './library-entries';

const items = [
	{ id: 'id-1', name: 'Cat', elements: [] },
	{ id: 'id-2', name: 'Box', elements: [] },
	{ id: 'id-3', name: 'box ', elements: [] },
	{ id: 'id-4', elements: [{ type: 'text', text: 'Load\nbalancer' }] },
] as unknown as LibraryItems;
const entries = toLibraryEntries(items);

describe('toLibraryEntries', () => {
	it('names an item by its id when it has no name of its own', () => {
		expect(entries.map(({ key }) => key)).toEqual(['Cat', 'id-2', 'id-3', 'id-4']);
	});

	it('reads the words drawn in an item', () => {
		expect(entries[3]?.text).toBe('Load balancer');
	});
});

describe('findLibraryEntry', () => {
	it('finds an item by name in any case, or by id', () => {
		expect(findLibraryEntry(entries, 'cat')?.id).toBe('id-1');
		expect(findLibraryEntry(entries, 'id-1')?.id).toBe('id-1');
	});

	it('finds nothing for a name two items share', () => {
		expect(findLibraryEntry(entries, 'Box')).toBeUndefined();
	});
});
