import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { LibraryItem, LibraryItems } from '@excalidraw/excalidraw/types';
import { libraryStorage } from './library-storage';

export type LibraryEntry = {
	/** What names the item: its name when no other item shares it, or its id. */
	key: string;
	id: string;
	name: string | null;
	/** The words drawn in it. */
	text: string;
	elements: readonly ExcalidrawElement[];
};

/** The items in the person's Excalidraw library, as last saved. */
export async function readLibraryEntries(): Promise<LibraryEntry[]> {
	const saved = await libraryStorage.load({ source: 'load' });
	return toLibraryEntries((saved?.libraryItems ?? []) as LibraryItems);
}

export function toLibraryEntries(items: LibraryItems): LibraryEntry[] {
	const nameCounts = new Map<string, number>();
	for (const item of items) {
		const name = comparable(item.name);
		nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1);
	}
	return items.map((item) => {
		const name = item.name?.trim() || null;
		const isOnlyOne = name !== null && nameCounts.get(comparable(name)) === 1;
		return {
			key: isOnlyOne ? name : item.id,
			id: item.id,
			name,
			text: drawnText(item),
			elements: item.elements,
		};
	});
}

export function findLibraryEntry(
	entries: readonly LibraryEntry[],
	key: string,
): LibraryEntry | undefined {
	return (
		entries.find((entry) => entry.id === key) ??
		entries.find((entry) => comparable(entry.key) === comparable(key))
	);
}

const comparable = (name = '') => name.trim().toLocaleLowerCase();

function drawnText({ elements }: LibraryItem): string {
	return elements
		.flatMap((element) => (element.type === 'text' ? element.text : []))
		.join(' ')
		.replace(/\s+/g, ' ')
		.trim();
}
