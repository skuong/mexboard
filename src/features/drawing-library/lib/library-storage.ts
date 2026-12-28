import type { LibraryPersistenceAdapter } from '@excalidraw/excalidraw/data/library';
import type { LibraryItems } from '@excalidraw/excalidraw/types';
import { load } from '@tauri-apps/plugin-store';
import { addSavedFonts, withFontNames } from '@/features/installed-fonts/lib/saved-fonts';

const LIBRARY_FILE_NAME = 'drawing-library.json';
const LIBRARY_ITEMS_KEY = 'libraryItems';

/** Keeps the drawing library in its own file, apart from the settings. */
export const libraryStorage: LibraryPersistenceAdapter = {
	async load() {
		const store = await load(LIBRARY_FILE_NAME);
		const libraryItems = await store.get<LibraryItems>(LIBRARY_ITEMS_KEY);
		if (!libraryItems) return null;
		await addSavedFonts(libraryItems.flatMap((item) => item.elements));
		return { libraryItems };
	},
	async save({ libraryItems }) {
		const store = await load(LIBRARY_FILE_NAME);
		await store.set(
			LIBRARY_ITEMS_KEY,
			libraryItems.map((item) => ({ ...item, elements: withFontNames(item.elements) })),
		);
		await store.save();
	},
};
