import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { fetch as tauriFetch } from '@tauri-apps/plugin-http';
import type { LibraryRequest } from './library-links';

export async function addLibraryFromSite(
	excalidrawAPI: ExcalidrawImperativeAPI,
	{ fileUrl, token }: LibraryRequest,
): Promise<void> {
	try {
		await excalidrawAPI.updateLibrary({
			libraryItems: downloadLibraryFile(fileUrl),
			prompt: token !== excalidrawAPI.id,
			merge: true,
			defaultStatus: 'published',
			openLibraryMenu: true,
		});
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		excalidrawAPI.updateScene({ appState: { errorMessage: message } });
	}
}

export async function downloadLibraryFile(fileUrl: string): Promise<Blob> {
	const response = await tauriFetch(fileUrl);
	if (!response.ok) throw new Error(`Could not download the library (${response.status}).`);
	return response.blob();
}
