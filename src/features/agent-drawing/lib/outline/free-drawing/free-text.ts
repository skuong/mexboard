import type { DrawnAlign, DrawnShape_Serialize } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import { heightOf } from '../layout/placed-parts';
import type { TextRuler } from '../text-ruler';
import { mostReadableOn } from '../theme/contrast';
import type { SlideFont } from '../theme/slide-font';
import type { ThemeStyle } from '../theme/slide-themes';
import { themeColor } from '../theme/theme-color';
import { titleInThemeCase } from '../theme/title-in-theme-case';
import { areaOf, type BoxKind } from './shape-kinds';
import { SPACE_FOR_WORDS } from './space-for-words';

const TEXT_SIZE = 36;
const TITLE_SIZE = 64;
const BOX_PADDING = 12;

export type FreeText = {
	words: string;
	lines: string[];
	area: SceneRect;
	wrapsAtWidth: boolean;
	fontSize: number;
	font: SlideFont;
	color: string;
	align: DrawnAlign;
	wordsBeforeCapitals?: string;
};

export function freeText(
	shape: DrawnShape_Serialize,
	slideTitle: string | null | undefined,
	theme: ThemeStyle,
	ruler: TextRuler,
): FreeText {
	const isTitle = shape.kind === 'title';
	const title = titleInThemeCase(slideTitle, theme);
	const words = isTitle ? title.words : (shape.text ?? '');
	const font = shape.font ?? (isTitle ? theme.titleFont : theme.bodyFont);
	const fontSize = shape.fontSize ?? (isTitle ? TITLE_SIZE : TEXT_SIZE);
	const { x, y, width } = areaOf(shape);
	const wrapWidth = font === 'code' ? 0 : width;
	const lines = linesIn(words, { fontSize, font, width: wrapWidth }, ruler);
	const widestLine = Math.max(...lines.map((line) => ruler.widthOf(line, fontSize, font)));
	return {
		words,
		lines,
		area: { x, y, width: wrapWidth || widestLine, height: heightOf(lines, fontSize, font) },
		wrapsAtWidth: wrapWidth > 0,
		fontSize,
		font,
		color: themeColor(shape.color ?? 'ink', theme),
		align: shape.align ?? 'left',
		wordsBeforeCapitals: isTitle ? title.wordsBeforeCapitals : undefined,
	};
}

export function textInBox(
	shape: DrawnShape_Serialize,
	kind: BoxKind,
	theme: ThemeStyle,
	ruler: TextRuler,
): FreeText | null {
	const words = shape.text?.trim();
	if (!words) return null;
	const box = areaOf(shape);
	const font = shape.font ?? theme.bodyFont;
	const fontSize = shape.fontSize ?? TEXT_SIZE;
	const width = Math.max(1, box.width * SPACE_FOR_WORDS[kind] - 2 * BOX_PADDING);
	const lines = linesIn(words, { fontSize, font, width }, ruler);
	const height = heightOf(lines, fontSize, font);
	const area = {
		x: box.x + (box.width - width) / 2,
		y: box.y + (box.height - height) / 2,
		width,
		height,
	};
	const color = shape.color ? themeColor(shape.color, theme) : readableColorIn(shape, theme);
	const align = shape.align ?? 'center';
	return { words, lines, area, wrapsAtWidth: true, fontSize, font, color, align };
}

function linesIn(
	words: string,
	{ fontSize, font, width }: { fontSize: number; font: SlideFont; width: number },
	ruler: TextRuler,
): string[] {
	if (font === 'code') return words.replace(/\t/g, '  ').split('\n');
	return ruler.wrap(words, fontSize, width || Number.POSITIVE_INFINITY, font);
}

function readableColorIn({ fill, hatched }: DrawnShape_Serialize, theme: ThemeStyle): string {
	if (!fill || hatched) return theme.ink;
	const { ink, onAccent, paper } = theme;
	return mostReadableOn(themeColor(fill, theme), [ink, onAccent, paper]) ?? ink;
}
