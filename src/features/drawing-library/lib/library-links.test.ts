import { describe, expect, it } from 'vitest';
import { LIBRARY_RETURN_URL, parseLibraryRequest } from './library-links';

const FILE_URL = 'https://libraries.excalidraw.com/libraries/someone/arrows.excalidrawlib';

function addLink(fileUrl: string, token?: string) {
	const tokenPart = token ? `&token=${token}` : '';
	return `${LIBRARY_RETURN_URL}#addLibrary=${encodeURIComponent(fileUrl)}${tokenPart}`;
}

describe('LIBRARY_RETURN_URL', () => {
	it('matches the link the libraries window catches', () => {
		expect(LIBRARY_RETURN_URL).toBe('mexboard://draw/library');
	});
});

describe('parseLibraryRequest', () => {
	it('reads the file and token from an Add to Excalidraw link', () => {
		expect(parseLibraryRequest(addLink(FILE_URL, 'abc'))).toEqual({
			fileUrl: FILE_URL,
			token: 'abc',
		});
	});

	it('keeps a missing token as null', () => {
		expect(parseLibraryRequest(addLink(FILE_URL))?.token).toBeNull();
	});

	it('ignores links that are not library links', () => {
		expect(parseLibraryRequest('mexboard://api/auth/magic-link/verify?token=x')).toBeNull();
		expect(parseLibraryRequest(`${LIBRARY_RETURN_URL}?addLibrary=${FILE_URL}`)).toBeNull();
	});

	it('refuses files from other sites', () => {
		expect(parseLibraryRequest(addLink('https://example.com/a.excalidrawlib'))).toBeNull();
		expect(
			parseLibraryRequest(addLink('https://libraries.excalidraw.com.example.com/a')),
		).toBeNull();
		expect(parseLibraryRequest(addLink('http://libraries.excalidraw.com/a'))).toBeNull();
	});

	it('refuses files outside the library folder', () => {
		expect(
			parseLibraryRequest(addLink('https://libraries.excalidraw.com/other/a.excalidrawlib')),
		).toBeNull();
	});

	it('refuses a link with no file', () => {
		expect(parseLibraryRequest(`${LIBRARY_RETURN_URL}#token=abc`)).toBeNull();
	});
});
