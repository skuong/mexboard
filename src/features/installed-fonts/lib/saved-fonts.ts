import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import { z } from 'zod';
import { addedFont, addFontToExcalidraw, type SavedFont } from './add-font-to-excalidraw';
import { fontIdOf } from './font-id';

const SAVED_FONT_KEY = 'mexboardFont';

const savedFontSchema = z.object({
	family: z.string().min(1),
	drawsKhmer: z.boolean().catch(false),
});

/** The elements with each installed font's name on its text, to save or send to another window. */
export function withFontNames<Element extends ExcalidrawElement>(
	elements: readonly Element[],
): Element[] {
	return elements.map((element) => {
		if (element.type !== 'text') return element;
		const font = addedFont(element.fontFamily);
		const { [SAVED_FONT_KEY]: earlierFont, ...customData } = element.customData ?? {};
		if (font) return { ...element, customData: { ...customData, [SAVED_FONT_KEY]: font } };
		return earlierFont ? { ...element, customData } : element;
	});
}

/** Call before Excalidraw draws elements that were saved or came from another window. */
export async function addSavedFonts(elements: readonly ExcalidrawElement[]) {
	const fonts = new Map(
		elements.flatMap((element) => {
			const font = savedFontOf(element);
			return font ? [[font.family, font] as const] : [];
		}),
	);
	await Promise.all(Array.from(fonts.values(), addFontToExcalidraw));
}

/** Null when the text has changed to another font since its font's name was saved. */
function savedFontOf(element: ExcalidrawElement): SavedFont | null {
	if (element.type !== 'text') return null;
	const { data: font } = savedFontSchema.safeParse(element.customData?.[SAVED_FONT_KEY]);
	return font && fontIdOf(font.family) === element.fontFamily ? font : null;
}
