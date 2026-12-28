import { readFile } from 'node:fs/promises';
import type { Plugin } from 'vite';
import { EDITED_FILES, type EditedFile } from './edits';

const editedFileAt = (path: string) =>
	EDITED_FILES.find((file) => path.split('?')[0].replace(/\\/g, '/').endsWith(file.path));

/** Fails the build when an Excalidraw update moved the code, so no hook is lost unnoticed. */
export function applyEdits(source: string, { path, edits, append }: EditedFile): string {
	const edited = edits.reduce((code, { find, replaceWith }) => {
		const [before, after, ...more] = code.split(find);
		if (after === undefined || more.length > 0) {
			throw new Error(`Expected exactly one "${find}" in ${path}. Did Excalidraw change?`);
		}
		return before + replaceWith + after;
	}, source);
	return edited + append;
}

/**
 * Lets the app decide where Excalidraw breaks words, add fonts and show its own
 * font menu, none of which Excalidraw offers. `src/lib/excalidraw-text-hooks.ts`
 * is the app's side.
 */
export function excalidrawTextHooks(): Plugin {
	return {
		name: 'mexboard:excalidraw-text-hooks',
		config: () => ({
			optimizeDeps: { esbuildOptions: { plugins: [editWhilePrebundling] } },
		}),
		transform(source, id) {
			const file = editedFileAt(id);
			return file && { code: applyEdits(source, file), map: null };
		},
	};
}

type EsbuildPlugin = NonNullable<
	NonNullable<NonNullable<import('vite').UserConfig['optimizeDeps']>['esbuildOptions']>['plugins']
>[number];

/** The dev server bundles dependencies with esbuild before Vite's transforms see them. */
const editWhilePrebundling: EsbuildPlugin = {
	name: 'mexboard:excalidraw-text-hooks',
	setup(build) {
		build.onLoad(
			{ filter: /@excalidraw[\\/]excalidraw[\\/]dist[\\/].*\.js$/ },
			async ({ path }) => {
				const file = editedFileAt(path);
				return file && { contents: applyEdits(await readFile(path, 'utf8'), file), loader: 'js' };
			},
		);
	},
};
