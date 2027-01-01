import type { DrawnShape_Serialize } from '@/bindings';
import { heightOf } from '../layout/placed-parts';
import type { TextRuler } from '../text-ruler';
import type { ThemeStyle } from '../theme/slide-themes';
import { themeColor } from '../theme/theme-color';
import { titleInThemeCase } from '../theme/title-in-theme-case';
import { type FreeText, type StyledWords, USUAL_TEXT_SIZE } from './free-text';
import { areaOf } from './shape-kinds';
import { wrapWords } from './wrap-words';

const USUAL_TITLE_SIZE = 64;

export function textOnSlide(
	shape: DrawnShape_Serialize,
	theme: ThemeStyle,
	ruler: TextRuler,
): FreeText {
	const styledWords: StyledWords = {
		words: shape.text ?? '',
		fontSize: shape.fontSize ?? USUAL_TEXT_SIZE,
		font: shape.font ?? theme.bodyFont,
		color: themeColor(shape.color ?? 'ink', theme),
		align: shape.align ?? 'left',
	};
	return placeWords(styledWords, shape, ruler);
}

export function titleOnSlide(
	shape: DrawnShape_Serialize,
	slideTitle: string | null | undefined,
	theme: ThemeStyle,
	ruler: TextRuler,
): FreeText {
	const styledWords: StyledWords = {
		...titleInThemeCase(slideTitle, theme),
		fontSize: shape.fontSize ?? USUAL_TITLE_SIZE,
		font: shape.font ?? theme.titleFont,
		color: themeColor(shape.color ?? 'ink', theme),
		align: shape.align ?? 'left',
	};
	return placeWords(styledWords, shape, ruler);
}

function placeWords(
	styledWords: StyledWords,
	shape: DrawnShape_Serialize,
	ruler: TextRuler,
): FreeText {
	const { words, fontSize, font } = styledWords;
	const { x, y, width } = areaOf(shape);
	const wrapsAtWidth = width > 0 && font !== 'code';
	const lines = wrapWords(words, styledWords, wrapsAtWidth ? width : Infinity, ruler);
	const widestLine = Math.max(...lines.map((line) => ruler.widthOf(line, fontSize, font)));
	return {
		...styledWords,
		lines,
		wrapsAtWidth,
		area: {
			x,
			y,
			width: wrapsAtWidth ? width : widestLine,
			height: heightOf(lines, fontSize, font),
		},
	};
}
