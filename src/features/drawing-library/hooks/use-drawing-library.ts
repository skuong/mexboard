import { useHandleLibrary } from '@excalidraw/excalidraw';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { useWindowEvent } from '@/hooks/use-window-event';
import { addLibraryFromSite } from '../lib/add-library-from-site';
import { parseLibraryRequest } from '../lib/library-links';
import { libraryStorage } from '../lib/library-storage';

/**
 * Saves the drawing library between sessions and adds libraries picked on
 * the libraries site, which the libraries window hands to this window.
 */
export function useDrawingLibrary(excalidrawAPI: ExcalidrawImperativeAPI | null) {
	useHandleLibrary({ excalidrawAPI, adapter: libraryStorage });

	useWindowEvent<string>('drawing::add-library', (link) => {
		const request = excalidrawAPI && parseLibraryRequest(link);
		if (request) void addLibraryFromSite(excalidrawAPI, request);
	});
}
