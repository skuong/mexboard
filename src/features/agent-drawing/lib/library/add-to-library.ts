import type { ExcalidrawImperativeAPI, LibraryItems } from '@excalidraw/excalidraw/types';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { itemsNotInLibrary } from '@/features/drawing-library/lib/items-not-in-library';
import { libraryStorage } from '@/features/drawing-library/lib/library-storage';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';

type UpdatedLibrary = { added: LibraryItems; library: LibraryItems };

/**
 * Adds the items the library doesn't have yet. An open Draw window keeps its
 * own copy of the library, so there Excalidraw adds them and saves the file.
 */
export function addToLibrary(items: LibraryItems): Promise<UpdatedLibrary> {
	return getCurrentWindow().label === 'draw' ? addOnCanvas(items) : addToFile(items);
}

async function addToFile(items: LibraryItems): Promise<UpdatedLibrary> {
	const saved = await libraryStorage.load({ source: 'load' });
	const current = (saved?.libraryItems ?? []) as LibraryItems;
	const added = itemsNotInLibrary(current, items);
	const library = [...added, ...current];
	if (added.length > 0) await libraryStorage.save({ libraryItems: library });
	return { added, library };
}

async function addOnCanvas(items: LibraryItems): Promise<UpdatedLibrary> {
	const excalidrawAPI = await canvasWhenReady();
	let added: LibraryItems = [];
	const library = await excalidrawAPI.updateLibrary({
		libraryItems: (current) => {
			added = itemsNotInLibrary(current, items);
			return [...added, ...current];
		},
		defaultStatus: 'published',
	});
	return { added, library };
}

function canvasWhenReady(): Promise<ExcalidrawImperativeAPI> {
	const { api } = usePresentationEditorStore.getState();
	if (api) return Promise.resolve(api);
	return new Promise((resolve) => {
		const stopWaiting = usePresentationEditorStore.subscribe((state) => {
			if (!state.api) return;
			stopWaiting();
			resolve(state.api);
		});
	});
}
