import { expect, it } from 'vitest';
import { pngSize } from './png-size';

const TWO_BY_ONE_PNG =
	'iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAADklEQVR4nGP4z8DwHwQBEPgD/U6VwW8AAAAASUVORK5CYII=';

it("reads the size from a PNG's header", () => {
	const png = Uint8Array.from(atob(TWO_BY_ONE_PNG), (character) => character.charCodeAt(0));
	expect(pngSize(png)).toEqual({ width: 2, height: 1 });
});
