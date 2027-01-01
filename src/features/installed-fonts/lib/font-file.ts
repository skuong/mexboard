import { platform } from '@tauri-apps/plugin-os';
import { cssFontName } from './css-font-name';

const loadedFamilies = new Set<string>();

export async function loadFontFileWhereCanvasNeedsIt(family: string) {
	if (platform() !== 'macos' || loadedFamilies.has(family)) return;
	const address = `installed-font://localhost/?${new URLSearchParams({ family })}`;
	const font = new FontFace(cssFontName(family), `url("${address}")`);
	const loadedFont = await font.load().catch(() => null);
	if (!loadedFont) return;
	document.fonts.add(loadedFont);
	loadedFamilies.add(family);
}
