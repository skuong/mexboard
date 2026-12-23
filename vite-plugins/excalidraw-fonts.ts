import { createReadStream } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, relative, sep } from 'node:path';
import type { Plugin } from 'vite';

/** Where the app serves Excalidraw's assets. Excalidraw adds `fonts/<Family>/<file>`. */
const ASSET_URL_PATH = '/excalidraw-assets/';

// The hand-drawn Chinese, Japanese and Korean font is 13 MB. Excalidraw falls back to its
// CDN for any font it can't find here, so that one still loads when the computer is online.
const LEFT_OUT_FAMILIES = new Set(['Xiaolai']);

function excalidrawFontsFolder() {
	// The package exports no package.json, so find its production build and look beside it.
	const productionEntry = createRequire(import.meta.url).resolve('@excalidraw/excalidraw');
	return join(dirname(productionEntry), 'fonts');
}

async function listFontFiles(folder: string): Promise<string[]> {
	const families = await readdir(folder, { withFileTypes: true });
	const shipped = families.filter(
		(entry) => entry.isDirectory() && !LEFT_OUT_FAMILIES.has(entry.name),
	);
	const perFamily = await Promise.all(
		shipped.map(async (family) => {
			const files = await readdir(join(folder, family.name));
			return files
				.filter((file) => file.endsWith('.woff2'))
				.map((file) => join(folder, family.name, file));
		}),
	);
	return perFamily.flat();
}

/** `/excalidraw-assets/fonts/Excalifont/Excalifont-Regular-….woff2` for a file in the package. */
const urlPathOf = (fontsFolder: string, file: string) =>
	`${ASSET_URL_PATH}fonts/${relative(fontsFolder, file).split(sep).join('/')}`;

/**
 * Ships Excalidraw's fonts with the app and points Excalidraw at them, so
 * drawings, slides and exports keep their hand-drawn look offline. Without it
 * Excalidraw fetches every font from esm.sh.
 */
export function excalidrawFonts(): Plugin {
	const fontsFolder = excalidrawFontsFolder();
	const fontFiles = listFontFiles(fontsFolder);
	return {
		name: 'mexboard:excalidraw-fonts',
		transformIndexHtml: () => [
			{
				// Set before any module runs, so Excalidraw reads it when it first loads.
				tag: 'script',
				children: `window.EXCALIDRAW_ASSET_PATH = ${JSON.stringify(ASSET_URL_PATH)};`,
				injectTo: 'head-prepend',
			},
		],
		configureServer(server) {
			server.middlewares.use(async (request, response, next) => {
				const file = (await fontFiles).find((each) => urlPathOf(fontsFolder, each) === request.url);
				if (!file) return next();
				response.setHeader('Content-Type', 'font/woff2');
				createReadStream(file).pipe(response);
			});
		},
		async generateBundle() {
			for (const file of await fontFiles) {
				this.emitFile({
					type: 'asset',
					fileName: urlPathOf(fontsFolder, file).slice(1),
					source: await readFile(file),
				});
			}
		},
	};
}
