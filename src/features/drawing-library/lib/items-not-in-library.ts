import type { LibraryItem, LibraryItems } from '@excalidraw/excalidraw/types';

export function itemsNotInLibrary(library: LibraryItems, items: LibraryItems): LibraryItems {
	const known = new Set(library.map(shapeIds));
	return items.filter((item) => !known.has(shapeIds(item)));
}

const shapeIds = ({ elements }: LibraryItem) => elements.map(({ id }) => id).join();
