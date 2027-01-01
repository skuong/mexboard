const LIBRARY_SITE_HOST = 'libraries.excalidraw.com';
export const LIBRARY_SITE_URL = `https://${LIBRARY_SITE_HOST}`;
const LIBRARY_FILES_PATH = '/libraries/';
export const LIBRARY_FILES_URL = `${LIBRARY_SITE_URL}${LIBRARY_FILES_PATH}`;

export const LIBRARY_RETURN_URL = `${import.meta.env.VITE_TAURI_APP_SCHEME}://draw/library`;

export type LibraryRequest = {
	fileUrl: string;
	token: string | null;
};

export function parseLibraryRequest(link: string): LibraryRequest | null {
	const prefix = `${LIBRARY_RETURN_URL}#`;
	if (!link.startsWith(prefix)) return null;

	const params = new URLSearchParams(link.slice(prefix.length));
	const fileUrl = toLibrarySiteUrl(params.get('addLibrary'));
	if (!fileUrl) return null;

	return { fileUrl, token: params.get('token') };
}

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
