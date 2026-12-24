import { createReadStream } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import type { Plugin } from 'vite';

/** Where the app serves the list. The emoji picker reads `${EMOJIBASE_URL}/en/data.json`. */
const EMOJIBASE_URL = '/emojibase-data';
const SHIPPED_FILES = ['en/data.json', 'en/messages.json'];
const URL_MODULE_ID = 'virtual:emojibase-url';
const RESOLVED_URL_MODULE_ID = `\0${URL_MODULE_ID}`;

function emojibaseDataFolder() {
	return dirname(createRequire(import.meta.url).resolve('emojibase-data/package.json'));
}

const urlPathOf = (file: string) => `${EMOJIBASE_URL}/${file}`;

/**
 * Ships the Emojibase emoji list with the app, so the emoji picker works
 * offline, and tells the picker where it is through `virtual:emojibase-url`.
 * Without it the picker fetches the list from a CDN.
 */
export function emojibaseData(): Plugin {
	const dataFolder = emojibaseDataFolder();
	return {
		name: 'mexboard:emojibase-data',
		resolveId: (id) => (id === URL_MODULE_ID ? RESOLVED_URL_MODULE_ID : undefined),
		load: (id) =>
			id === RESOLVED_URL_MODULE_ID
				? `export const EMOJIBASE_URL = ${JSON.stringify(EMOJIBASE_URL)};`
				: undefined,
		configureServer(server) {
			server.middlewares.use((request, response, next) => {
				const file = SHIPPED_FILES.find((each) => urlPathOf(each) === request.url);
				if (!file) return next();
				response.setHeader('Content-Type', 'application/json');
				if (request.method === 'HEAD') return response.end();
				createReadStream(join(dataFolder, file)).pipe(response);
			});
		},
		async generateBundle() {
			for (const file of SHIPPED_FILES) {
				this.emitFile({
					type: 'asset',
					fileName: urlPathOf(file).slice(1),
					source: await readFile(join(dataFolder, file)),
				});
			}
		},
	};
}
