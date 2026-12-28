import {
	type CatalogLibrary,
	downloadLibraryCatalog,
} from '@/features/drawing-library/lib/library-catalog';
import { libraryDownloadFailed } from './library-download-failed';

export async function loadLibraryCatalog(): Promise<CatalogLibrary[]> {
	try {
		return await downloadLibraryCatalog();
	} catch (error) {
		throw libraryDownloadFailed(error);
	}
}
