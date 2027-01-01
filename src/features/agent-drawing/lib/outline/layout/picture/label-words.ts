import type { PictureLabel_Serialize } from '@/bindings';
import type { TextRuler } from '../../text-ruler';
import type { SlideFont } from '../../theme/slide-font';
import type { ThemeStyle } from '../../theme/slide-themes';
import { heightOf, type PlacedText, placeText } from '../placed-parts';
import type { Side } from './tip-on-part';

const WIDEST_LABEL = 330;
const NAME_SIZE = 40;
const DETAIL_SIZE = 30;

export type LabelWords = {
	part: string;
	nameLines: string[];
	detailLines: string[];
	width: number;
	height: number;
	middleOfFirstLine: number;
};

export function labelWords(
	{ part, text, detail }: PictureLabel_Serialize,
	{ numberFont, bodyFont }: ThemeStyle,
	ruler: TextRuler,
): LabelWords {
	const nameLines = ruler.wrap(text, NAME_SIZE, WIDEST_LABEL, numberFont);
	const detailLines = detail ? ruler.wrap(detail, DETAIL_SIZE, WIDEST_LABEL, bodyFont) : [];
	const nameHeight = heightOf(nameLines, NAME_SIZE, numberFont);
	const widthsOf = (lines: readonly string[], size: number, font: SlideFont) =>
		lines.map((line) => ruler.widthOf(line, size, font));
	return {
		part,
		nameLines,
		detailLines,
		width: Math.max(
			...widthsOf(nameLines, NAME_SIZE, numberFont),
			...widthsOf(detailLines, DETAIL_SIZE, bodyFont),
		),
		height: nameHeight + heightOf(detailLines, DETAIL_SIZE, bodyFont),
		middleOfFirstLine: heightOf([text], NAME_SIZE, numberFont) / 2,
	};
}

export function placeLabelWords(
	{ nameLines, detailLines }: LabelWords,
	{ edge, top, side, item }: { edge: number; top: number; side: Side; item: number },
	{ numberFont, muted }: ThemeStyle,
): PlacedText[] {
	const inLabel = {
		item,
		group: `label-${item}`,
		isAfterShape: true,
		...(side === 'left' && { rightEdge: edge }),
	};
	const detailTop = top + heightOf(nameLines, NAME_SIZE, numberFont);
	const name = placeText(
		'label',
		nameLines,
		NAME_SIZE,
		{ x: edge, y: top },
		{
			font: numberFont,
			...inLabel,
		},
	);
	const detail = placeText(
		'label',
		detailLines,
		DETAIL_SIZE,
		{ x: edge, y: detailTop },
		{
			color: muted,
			...inLabel,
		},
	);
	return [name, detail].filter(({ text }) => text);
}
