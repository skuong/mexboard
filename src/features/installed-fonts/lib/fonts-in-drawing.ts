import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { InstalledFont } from '@/bindings';
import { addedFont } from './add-font-to-excalidraw';
import { DRAWING_FONTS, type FontChoice, RETIRED_FONTS } from './drawing-fonts';
import { installedChoices } from './font-groups';

export function fontIdsIn(elements: readonly ExcalidrawElement[]): number[] {
	const ids = elements.flatMap((element) =>
		element.type === 'text' && !element.isDeleted ? [element.fontFamily] : [],
	);
	return Array.from(new Set(ids));
}

/**
 * A font the drawing uses that isn't installed is listed too, marked missing.
 * Installed is undefined while the fonts are being read.
 */
export function fontChoicesFor(
	ids: number[],
	installed: InstalledFont[] | undefined,
): FontChoice[] {
	const known = [...DRAWING_FONTS, ...RETIRED_FONTS, ...installedChoices(installed ?? [])];
	return ids.flatMap((id) => {
		const font = known.find((each) => each.id === id);
		if (font) return font;
		const namedInDrawing = addedFont(id);
		if (!namedInDrawing) return [];
		return { ...namedInDrawing, id, drawsLatin: true, missing: installed !== undefined };
	});
}

/** Null for a number this window has no name for. */
export function fontNameOf(id: number): string | null {
	const fromExcalidraw = [...DRAWING_FONTS, ...RETIRED_FONTS].find((font) => font.id === id);
	return fromExcalidraw?.family ?? addedFont(id)?.family ?? null;
}
