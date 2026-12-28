import { loadLibraryFromBlob } from '@excalidraw/excalidraw';
import type { LibraryItems } from '@excalidraw/excalidraw/types';
import type { AddedLibrary_Deserialize, AddLibraryParams } from '@/bindings';
import { downloadLibraryFile } from '@/features/drawing-library/lib/add-library-from-site';
import {
	type CatalogLibrary,
	findCatalogLibrary,
} from '@/features/drawing-library/lib/library-catalog';
import { toLibraryEntries } from '@/features/drawing-library/lib/library-entries';
import { libraryFileUrl } from '@/features/drawing-library/lib/library-links';
import { DrawingJobFailure } from '../job-failure';
import { addToLibrary } from './add-to-library';
import { describeLibraryEntry } from './describe-library-entry';
import { rankLibraries } from './find-libraries';
import { libraryDownloadFailed } from './library-download-failed';
import { loadLibraryCatalog } from './load-library-catalog';

const SHOWN_ITEMS = 30;

/** Adds a public library to the person's own, from the one site libraries may come from. */
export async function addLibrary({ library }: AddLibraryParams): Promise<AddedLibrary_Deserialize> {
	const catalog = await loadLibraryCatalog();
	const found = findCatalogLibrary(catalog, library);
	const fileUrl = found && libraryFileUrl(found.source);
	if (!fileUrl) throw libraryNotFound(catalog, library);

	const items = await downloadItems(fileUrl);
	const { added, library: updated } = await addToLibrary(items);
	const addedIds = new Set(added.map(({ id }) => id));
	const addedEntries = toLibraryEntries(updated).filter(({ id }) => addedIds.has(id));
	return {
		name: found.name,
		source: found.source,
		added: added.length,
		addedItems: addedEntries.slice(0, SHOWN_ITEMS).map(describeLibraryEntry),
		alreadyThere: items.length - added.length,
	};
}

async function downloadItems(fileUrl: string): Promise<LibraryItems> {
	try {
		return await loadLibraryFromBlob(await downloadLibraryFile(fileUrl), 'published');
	} catch (error) {
		throw libraryDownloadFailed(error);
	}
}

function libraryNotFound(catalog: readonly CatalogLibrary[], wanted: string): DrawingJobFailure {
	const closest = rankLibraries(catalog, wanted).slice(0, 3);
	const suggestion = closest.map(({ source }) => source).join(', ');
	return new DrawingJobFailure(
		'libraryNotFound',
		`libraries.excalidraw.com has no library "${wanted}".`,
		`${suggestion ? `The closest are ${suggestion}. ` : ''}Search with \`mxb library find\` or find_libraries.`,
	);
}
