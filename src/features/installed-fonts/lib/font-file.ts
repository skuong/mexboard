import { platform } from '@tauri-apps/plugin-os';
import { cssFontName } from './css-font-name';

const loadedFamilies = new Set<string>();

/**
 * On macOS the page can use fonts people installed themselves but a canvas
 * can't, unless the page loads the font's file.
 */
export async function loadFontFileWhereCanvasNeedsIt(family: string) {
	if (platform() !== 'macos' || loadedFamilies.has(family)) return;
	const address = `installed-font://localhost/?${new URLSearchParams({ family })}`;
	try {
		document.fonts.add(await new FontFace(cssFontName(family), `url("${address}")`).load());
		loadedFamilies.add(family);
	} catch {
		// Not installed, or one of the Mac's own fonts, which a canvas can use without the file.
	}
}
