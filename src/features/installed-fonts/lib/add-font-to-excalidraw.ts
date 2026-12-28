import { FONT_FAMILY, FontRegistry } from '@excalidraw/excalidraw';
import type { InstalledFont } from '@/bindings';
import type {} from '@/lib/excalidraw-text-hooks';
import { cssFontName } from './css-font-name';
import { loadFontFileWhereCanvasNeedsIt } from './font-file';
import { fontIdOf } from './font-id';
import { measureFontMetrics } from './font-metrics';

/** What a drawing keeps of an installed font, so another computer knows which one it was. */
export type SavedFont = Pick<InstalledFont, 'family' | 'drawsKhmer'>;

const addedFonts = new Map<number, SavedFont>();

/** Null for Excalidraw's own fonts. */
export const addedFont = (id: number) => addedFonts.get(id) ?? null;

/** Makes the font usable on the canvas and returns the number Excalidraw knows it by. */
export async function addFontToExcalidraw({ family, drawsKhmer }: SavedFont): Promise<number> {
	const id = fontIdOf(family);
	await loadFontFileWhereCanvasNeedsIt(family);
	const metrics = measureFontMetrics(family, drawsKhmer);
	Object.assign(FONT_FAMILY, { [cssFontName(family)]: id });
	FontRegistry.registered.set(id, { metadata: { metrics, local: true }, fontFaces: [] });
	addedFonts.set(id, { family, drawsKhmer });
	return id;
}
