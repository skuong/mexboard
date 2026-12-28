import type { InstalledFont } from '@/bindings';
import { DRAWING_FONTS, type FontChoice, RETIRED_FONTS } from './drawing-fonts';
import { fontIdOf } from './font-id';

export type FontGroup = { title: string; items: FontChoice[] };

type FontList = {
	installed: InstalledFont[];
	inDrawing: FontChoice[];
	onlyKhmer: boolean;
	query: string;
};

/** The font menu's rows. A search looks through every font, whichever list is showing. */
export function groupFonts({ installed, inDrawing, onlyKhmer, query }: FontList): FontGroup[] {
	const idsInDrawing = new Set(inDrawing.map((font) => font.id));
	const notInDrawing = (font: FontChoice) => !idsInDrawing.has(font.id);
	const groups = [
		{ title: 'In this drawing', items: inDrawing },
		{ title: 'Drawing fonts', items: DRAWING_FONTS.filter(notInDrawing) },
		{
			title: onlyKhmer ? 'Khmer fonts' : 'Installed fonts',
			items: installedChoices(installed).filter(notInDrawing),
		},
	];
	const searched = query.trim().toLowerCase();
	if (searched) {
		const everyFont = groups.flatMap((group) => group.items);
		const found = everyFont.filter((font) => font.family.toLowerCase().includes(searched));
		return withoutEmptyGroups([{ title: 'Results', items: found }]);
	}
	if (!onlyKhmer) return withoutEmptyGroups(groups);
	return withoutEmptyGroups(
		groups.map(({ title, items }) => ({ title, items: items.filter((font) => font.drawsKhmer) })),
	);
}

/** Leaves out installed copies of Excalidraw's fonts, which would show twice. */
export function installedChoices(installed: InstalledFont[]): FontChoice[] {
	const names = new Set([...DRAWING_FONTS, ...RETIRED_FONTS].map((font) => font.family));
	return installed
		.filter((font) => !names.has(font.family))
		.map((font) => ({ ...font, id: fontIdOf(font.family) }));
}

const withoutEmptyGroups = (groups: FontGroup[]) => groups.filter(({ items }) => items.length > 0);
