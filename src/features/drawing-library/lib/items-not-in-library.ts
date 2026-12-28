import type { LibraryItem, LibraryItems } from '@excalidraw/excalidraw/types';

/**
 * Compares items by the shapes in them. Their own ids, and the versions
 * Excalidraw's mergeLibraryItems goes by, are new each time an older library
 * file is read, so the same library would be added again and again.
 */
export function itemsNotInLibrary(library: LibraryItems, items: LibraryItems): LibraryItems {
	const known = new Set(library.map(shapeIds));
	return items.filter((item) => !known.has(shapeIds(item)));
}

const shapeIds = ({ elements }: LibraryItem) => elements.map(({ id }) => id).join();
