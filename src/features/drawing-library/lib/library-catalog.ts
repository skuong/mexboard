import { fetch as tauriFetch } from '@tauri-apps/plugin-http';
import { z } from 'zod';
import { LIBRARY_FILES_URL, LIBRARY_SITE_URL } from './library-links';

const LIBRARY_CATALOG_URL = `${LIBRARY_SITE_URL}/libraries.json`;

const catalogEntrySchema = z.object({
	/** The file's place on the site, such as "someone/arrows.excalidrawlib". */
	source: z.string().min(1),
	name: z.string(),
	description: z.string().catch(''),
	authors: z.array(z.object({ name: z.string() })).catch([]),
	itemNames: z.array(z.string()).catch([]),
});

export type CatalogLibrary = z.infer<typeof catalogEntrySchema>;

/** The public libraries listed on libraries.excalidraw.com. */
export async function downloadLibraryCatalog(): Promise<CatalogLibrary[]> {
	const response = await tauriFetch(LIBRARY_CATALOG_URL);
	if (!response.ok) throw new Error(`Could not download the library list (${response.status}).`);
	const entries = z.array(z.unknown()).parse(await response.json());
	return entries.flatMap((entry) => catalogEntrySchema.safeParse(entry).data ?? []);
}

/** A library by its source, its file's address, or its exact name. */
export function findCatalogLibrary(
	catalog: readonly CatalogLibrary[],
	wanted: string,
): CatalogLibrary | undefined {
	const source = wanted.trim().replace(LIBRARY_FILES_URL, '');
	const name = wanted.trim().toLowerCase();
	return (
		catalog.find((library) => library.source === source) ??
		catalog.find((library) => library.name.trim().toLowerCase() === name)
	);
}
