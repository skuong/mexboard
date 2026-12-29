import type { LibraryItems } from '@excalidraw/excalidraw/types';
import { type LibraryEntry, toLibraryEntries } from './library-entries';
import { libraryStorage } from './library-storage';

/** The items in the person's Excalidraw library, as last saved. */
export async function readLibraryEntries(): Promise<LibraryEntry[]> {
	const saved = await libraryStorage.load({ source: 'load' });
	return toLibraryEntries((saved?.libraryItems ?? []) as LibraryItems);
}
