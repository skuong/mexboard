import { useHandleLibrary } from '@excalidraw/excalidraw';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { useEffect } from 'react';
import { addLibraryFromSite } from '../lib/add-library-from-site';
import { parseLibraryRequest } from '../lib/library-links';
import { libraryStorage } from '../lib/library-storage';

/**
 * Saves the drawing library between sessions and adds libraries picked on
 * the libraries site, which the libraries window hands to this window.
 */
export function useDrawingLibrary(excalidrawAPI: ExcalidrawImperativeAPI | null) {
	useHandleLibrary({ excalidrawAPI, adapter: libraryStorage });

	useEffect(() => {
		if (!excalidrawAPI) return;
		let disposed = false;
		let unlisten: (() => void) | undefined;
		void getCurrentWindow()
			.listen<string>('drawing::add-library', (event) => {
				const request = parseLibraryRequest(event.payload);
				if (request) void addLibraryFromSite(excalidrawAPI, request);
			})
			.then((stopListening) => {
				if (disposed) stopListening();
				else unlisten = stopListening;
			});
		return () => {
			disposed = true;
			unlisten?.();
		};
	}, [excalidrawAPI]);
}
