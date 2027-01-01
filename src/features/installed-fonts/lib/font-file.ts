import { platform } from '@tauri-apps/plugin-os';
import { cssFontName } from './css-font-name';

const loadedFamilies = new Set<string>();

export async function loadFontFileWhereCanvasNeedsIt(family: string) {
	if (platform() !== 'macos' || loadedFamilies.has(family)) return;
	const address = `installed-font://localhost/?${new URLSearchParams({ family })}`;
	try {
		document.fonts.add(await new FontFace(cssFontName(family), `url("${address}")`).load());
		loadedFamilies.add(family);
	} catch {}
}
