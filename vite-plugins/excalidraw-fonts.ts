import { createReadStream } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, relative, sep } from 'node:path';
import type { Plugin } from 'vite';

const ASSET_URL_PATH = '/excalidraw-assets/';

const LEFT_OUT_FAMILIES = new Set(['Xiaolai']);

function excalidrawFontsFolder() {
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

const urlPathOf = (fontsFolder: string, file: string) =>
	`${ASSET_URL_PATH}fonts/${relative(fontsFolder, file).split(sep).join('/')}`;

export function excalidrawFonts(): Plugin {
	const fontsFolder = excalidrawFontsFolder();
	const fontFiles = listFontFiles(fontsFolder);
	return {
		name: 'mexboard:excalidraw-fonts',
		transformIndexHtml: () => [
			{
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
