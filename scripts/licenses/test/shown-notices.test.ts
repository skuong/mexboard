import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import licenseNotices from '@/features/licenses/license-notices.json';
import packageJson from '../../../package.json' with { type: 'json' };
import { LIBRARIES_INSIDE_CRATES } from '../create-crate-notices.ts';
import { createFontNotices, DRAWING_FONTS } from '../create-font-notices.ts';
import { createPackageNotices } from '../create-package-notices.ts';
import { listDirectCrates } from '../list-direct-crates.ts';
import { DEPENDENCIES_THAT_STAY_OUT_OF_THE_APP } from '../list-packages-in-the-app.ts';

const HOW_TO_UPDATE = 'Run "pnpm write-license-notices" and commit license-notices.json';

const DRAWING_FONTS_FOLDER = 'node_modules/@excalidraw/excalidraw/dist/prod/fonts';
const FONT_THAT_STAYS_OUT_OF_THE_APP = 'Xiaolai';

const listedPackages = licenseNotices.packages.flatMap(({ names }) => names);
const listedRustLibraries = licenseNotices.rustLibraries.flatMap(({ names }) => names);

describe('the notices shown in the app', () => {
	it('match the license files of the installed packages', () => {
		expect(createPackageNotices(listedPackages), HOW_TO_UPDATE).toEqual(licenseNotices.packages);
	});

	it('match the saved notices of the fonts', () => {
		expect(createFontNotices(), HOW_TO_UPDATE).toEqual(licenseNotices.fonts);
	});

	it('cover every dependency that goes into the app', () => {
		const missing = Object.keys(packageJson.dependencies).filter(
			(name) =>
				!listedPackages.includes(name) && !DEPENDENCIES_THAT_STAY_OUT_OF_THE_APP.includes(name),
		);
		expect(missing, HOW_TO_UPDATE).toEqual([]);
	});

	it('cover every crate that the app and mxb use directly', () => {
		const missing = listDirectCrates().filter((name) => !listedRustLibraries.includes(name));
		expect(missing, HOW_TO_UPDATE).toEqual([]);
	});

	it('leave out crates that are gone from Cargo.lock', () => {
		const lockFile = readFileSync('src-tauri/Cargo.lock', 'utf-8');
		const gone = listedRustLibraries.filter(
			(name) =>
				!LIBRARIES_INSIDE_CRATES.some((library) => library.name === name) &&
				!lockFile.includes(`\nname = "${name}"\n`),
		);
		expect(gone, HOW_TO_UPDATE).toEqual([]);
	});

	it("cover every font family that Excalidraw's drawings can use", () => {
		const missing = readdirSync(DRAWING_FONTS_FOLDER).filter(
			(family) =>
				family !== FONT_THAT_STAYS_OUT_OF_THE_APP &&
				!DRAWING_FONTS.some(({ name }) => name.replaceAll(' ', '').startsWith(family)),
		);
		expect(missing, 'Add the font to create-font-notices.ts').toEqual([]);
	});
});
