import { resolve } from 'node:path';
import { build } from 'esbuild';
import type { Plugin } from 'vite';

const SUFFIX = '?bundled-script';
const PREFIX = '\0bundled-script:';

export function bundledScript(alias: Record<string, string>): Plugin {
	return {
		name: 'mexboard:bundled-script',
		enforce: 'pre',
		async resolveId(source, importer) {
			if (!source.endsWith(SUFFIX)) return null;
			const entry = await this.resolve(source.slice(0, -SUFFIX.length), importer, {
				skipSelf: true,
			});
			return entry ? PREFIX + entry.id : null;
		},
		async load(id) {
			if (!id.startsWith(PREFIX)) return null;
			const result = await build({
				entryPoints: [id.slice(PREFIX.length)],
				alias,
				bundle: true,
				format: 'iife',
				minify: true,
				target: 'es2020',
				metafile: true,
				write: false,
			});
			for (const input of Object.keys(result.metafile.inputs)) this.addWatchFile(resolve(input));
			return `export default ${JSON.stringify(result.outputFiles[0]?.text ?? '')};`;
		},
	};
}
