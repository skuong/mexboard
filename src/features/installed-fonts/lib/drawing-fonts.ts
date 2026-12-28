import type { InstalledFont } from '@/bindings';

export type FontChoice = InstalledFont & {
	/** The number Excalidraw knows the font by. */
	id: number;
	/** Used in the drawing, but not on this computer. */
	missing?: boolean;
};

const drawingFont = (family: string, id: number): FontChoice => ({
	id,
	family,
	drawsKhmer: false,
	drawsLatin: true,
});

/** The fonts that come with Excalidraw. */
export const DRAWING_FONTS = [
	drawingFont('Excalifont', 5),
	drawingFont('Nunito', 6),
	drawingFont('Lilita One', 7),
	drawingFont('Comic Shanns', 8),
];

/** Excalidraw no longer offers these, but older drawings still use them. */
export const RETIRED_FONTS = [
	drawingFont('Virgil', 1),
	drawingFont('Helvetica', 2),
	drawingFont('Cascadia', 3),
	drawingFont('Liberation Sans', 9),
];
