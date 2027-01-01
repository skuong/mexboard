import type { InstalledFont } from '@/bindings';

export type FontChoice = InstalledFont & {
	id: number;
	missing?: boolean;
};

const drawingFont = (family: string, id: number): FontChoice => ({
	id,
	family,
	drawsKhmer: false,
	drawsLatin: true,
});

export const DRAWING_FONTS = [
	drawingFont('Excalifont', 5),
	drawingFont('Nunito', 6),
	drawingFont('Lilita One', 7),
	drawingFont('Comic Shanns', 8),
];

export const RETIRED_FONTS = [
	drawingFont('Virgil', 1),
	drawingFont('Helvetica', 2),
	drawingFont('Cascadia', 3),
	drawingFont('Liberation Sans', 9),
];
