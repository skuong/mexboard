const LIBRARY_SITE_HOST = 'libraries.excalidraw.com';
export const LIBRARY_SITE_URL = `https://${LIBRARY_SITE_HOST}`;
/** Library files live here; the app may only download from this folder. */
const LIBRARY_FILES_PATH = '/libraries/';
export const LIBRARY_FILES_URL = `${LIBRARY_SITE_URL}${LIBRARY_FILES_PATH}`;

/**
 * Where the libraries site sends "Add to Excalidraw". It's never opened: the
 * libraries window catches it and hands it to this window.
 */
export const LIBRARY_RETURN_URL = `${import.meta.env.VITE_TAURI_APP_SCHEME}://draw/library`;

export type LibraryRequest = {
	fileUrl: string;
	/** The drawing window's id when it opened the site, or null if missing. */
	token: string | null;
};

/**
 * Reads an "Add to Excalidraw" link, such as
 * `mexboard://draw/library#addLibrary=<file url>&token=<id>`.
 * Returns null for any other link, or for a file that isn't in the libraries
 * site's library folder.
 */
export function parseLibraryRequest(link: string): LibraryRequest | null {
	const prefix = `${LIBRARY_RETURN_URL}#`;
	if (!link.startsWith(prefix)) return null;

	const params = new URLSearchParams(link.slice(prefix.length));
	const fileUrl = toLibrarySiteUrl(params.get('addLibrary'));
	if (!fileUrl) return null;

	return { fileUrl, token: params.get('token') };
}

/** The address of a file in the library folder, or null for one outside it. */
export function libraryFileUrl(source: string): string | null {
	return toLibrarySiteUrl(`${LIBRARY_FILES_URL}${source}`);
}

function toLibrarySiteUrl(value: string | null): string | null {
	if (!value || !URL.canParse(value)) return null;
	const url = new URL(value);
	const isLibraryFile =
		url.protocol === 'https:' &&
		url.hostname === LIBRARY_SITE_HOST &&
		url.pathname.startsWith(LIBRARY_FILES_PATH);
	if (!isLibraryFile) return null;
	return url.href;
}
