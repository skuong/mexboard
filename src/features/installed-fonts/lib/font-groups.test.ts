import { describe, expect, it } from 'vitest';
import { DRAWING_FONTS } from './drawing-fonts';
import { groupFonts, installedChoices } from './font-groups';

const installed = [
	{ family: 'Arimo', drawsKhmer: false, drawsLatin: true },
	{ family: 'Battambang', drawsKhmer: true, drawsLatin: true },
	{ family: 'Moul', drawsKhmer: true, drawsLatin: true },
	{ family: 'Nunito', drawsKhmer: false, drawsLatin: true },
];
const [, battambang] = installedChoices(installed);

function listed(options: { onlyKhmer?: boolean; query?: string } = {}) {
	const groups = groupFonts({
		installed,
		inDrawing: [battambang, DRAWING_FONTS[0]],
		onlyKhmer: false,
		query: '',
		...options,
	});
	return groups.map(({ title, items }) => [title, items.map((font) => font.family)]);
}

describe('groupFonts', () => {
	it("starts with the drawing's fonts and lists no font twice", () => {
		expect(listed()).toEqual([
			['In this drawing', ['Battambang', 'Excalifont']],
			['Drawing fonts', ['Nunito', 'Lilita One', 'Comic Shanns']],
			['Installed fonts', ['Arimo', 'Moul']],
		]);
	});

	it('lists only fonts with Khmer letters when asked', () => {
		expect(listed({ onlyKhmer: true })).toEqual([
			['In this drawing', ['Battambang']],
			['Khmer fonts', ['Moul']],
		]);
	});

	it('searches every font, even while only Khmer ones are listed', () => {
		expect(listed({ onlyKhmer: true, query: ' ARI ' })).toEqual([['Results', ['Arimo']]]);
		expect(listed({ query: 'no such font' })).toEqual([]);
	});
});
