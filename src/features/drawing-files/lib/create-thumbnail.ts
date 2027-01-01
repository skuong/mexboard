import { exportToBlob, getNonDeletedElements } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { AppState, BinaryFiles } from '@excalidraw/excalidraw/types';
import { blobToBase64 } from './blob-to-base64';

const THUMBNAIL_MAX_SIZE = 1280;

export async function createThumbnail(
	elements: readonly ExcalidrawElement[],
	appState: Partial<AppState>,
	files: BinaryFiles,
): Promise<string | null> {
	const visibleElements = getNonDeletedElements(elements);
	if (visibleElements.length === 0) return null;
	try {
		const blob = await exportToBlob({
			elements: visibleElements,
			appState: { ...appState, exportBackground: true, exportWithDarkMode: false },
			files,
			mimeType: 'image/png',
			maxWidthOrHeight: THUMBNAIL_MAX_SIZE,
		});
		return await blobToBase64(blob);
	} catch (thumbnailError) {
		console.warn('Could not create drawing preview', thumbnailError);
		return null;
	}
}
