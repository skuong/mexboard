const LIBRARY_SITE_HOST = 'libraries.excalidraw.com';
/** Library files live here; the app may only download from this folder. */
const LIBRARY_FILES_PATH = '/libraries/';

/**
 * Where the libraries site sends "Add to Excalidraw". The app's own address
 * can't be opened from a browser, so the site hands the library back through
 * Mexboard's deep link instead.
 */
export const LIBRARY_RETURN_URL = `${import.meta.env.VITE_TAURI_APP_SCHEME}://draw/library`;

export type LibraryRequest = {
	/** The `.excalidrawlib` file to download. */
	fileUrl: string;
	/** The drawing window's id when it opened the site, or null if missing. */
	token: string | null;
};

/**
 * Reads an "Add to Excalidraw" deep link, such as
 * `mexboard://draw/library#addLibrary=<file url>&token=<id>`.
 * Returns null for any other link, or for a file that isn't in the libraries
 * site's library folder.
 */
export function parseLibraryRequest(deepLink: string): LibraryRequest | null {
	const prefix = `${LIBRARY_RETURN_URL}#`;
	if (!deepLink.startsWith(prefix)) return null;

	const params = new URLSearchParams(deepLink.slice(prefix.length));
	const fileUrl = toLibrarySiteUrl(params.get('addLibrary'));
	if (!fileUrl) return null;

	return { fileUrl, token: params.get('token') };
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
