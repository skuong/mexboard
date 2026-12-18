import { useHandleLibrary } from '@excalidraw/excalidraw';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { useEffect } from 'react';
import { addLibraryFromSite } from '../lib/add-library-from-site';
import { parseLibraryRequest } from '../lib/library-links';
import { libraryStorage } from '../lib/library-storage';

/** Set by the app when it opens this window to add a library. */
const ADD_LIBRARY_ROUTE_PARAM = 'add_library';

/**
 * Saves the drawing library between sessions and adds libraries picked on
 * the libraries site. The app hands their links to this window, either in
 * the route when it opens the window or as an event when it's already open.
 */
export function useDrawingLibrary(excalidrawAPI: ExcalidrawImperativeAPI | null) {
	useHandleLibrary({ excalidrawAPI, adapter: libraryStorage });

	useEffect(() => {
		if (!excalidrawAPI) return;
		const addFromLink = (link: string | null) => {
			const request = link ? parseLibraryRequest(link) : null;
			if (request) void addLibraryFromSite(excalidrawAPI, request);
		};

		addFromLink(readRouteParam(ADD_LIBRARY_ROUTE_PARAM));

		let disposed = false;
		let unlisten: (() => void) | undefined;
		void getCurrentWindow()
			.listen<string>('drawing::add-library', (event) => addFromLink(event.payload))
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

function readRouteParam(name: string): string | null {
	return new URLSearchParams(window.location.hash.split('?')[1] ?? '').get(name);
}
