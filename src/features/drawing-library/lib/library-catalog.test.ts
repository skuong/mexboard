import { describe, expect, it } from 'vitest';
import { type CatalogLibrary, findCatalogLibrary } from './library-catalog';
import { libraryFileUrl } from './library-links';

const arrows: CatalogLibrary = {
	source: 'someone/arrows.excalidrawlib',
	name: 'Arrows ',
	description: '',
	authors: [],
	itemNames: [],
};

describe('findCatalogLibrary', () => {
	it('finds a library by its source, its address or its name', () => {
		const address = 'https://libraries.excalidraw.com/libraries/someone/arrows.excalidrawlib';
		for (const wanted of [arrows.source, address, 'arrows']) {
			expect(findCatalogLibrary([arrows], wanted)).toBe(arrows);
		}
		expect(findCatalogLibrary([arrows], 'https://example.com/arrows.excalidrawlib')).toBe(
			undefined,
		);
	});
});

describe('libraryFileUrl', () => {
	it('stays inside the library folder', () => {
		expect(libraryFileUrl(arrows.source)).toMatch(/\/libraries\/someone\/arrows/);
		expect(libraryFileUrl('../secret.json')).toBeNull();
	});
});
