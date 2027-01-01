import type { DrawnShape_Serialize } from '@/bindings';
import { heightOf } from '../layout/placed-parts';
import type { TextRuler } from '../text-ruler';
import { mostReadableOn } from '../theme/contrast';
import type { ThemeStyle } from '../theme/slide-themes';
import { themeColor } from '../theme/theme-color';
import { type FreeText, type StyledWords, USUAL_TEXT_SIZE } from './free-text';
import { areaOf, type BoxKind } from './shape-kinds';
import { SPACE_FOR_WORDS } from './space-for-words';
import { wrapWords } from './wrap-words';

const BOX_PADDING = 12;
const NARROWEST_TEXT = 1;

export function textInBox(
	shape: DrawnShape_Serialize,
	boxKind: BoxKind,
	theme: ThemeStyle,
	ruler: TextRuler,
): FreeText | null {
	const words = shape.text?.trim();
	if (!words) return null;
	const styledWords: StyledWords = {
		words,
		fontSize: shape.fontSize ?? USUAL_TEXT_SIZE,
		font: shape.font ?? theme.bodyFont,
		color: shape.color ? themeColor(shape.color, theme) : readableColorIn(shape, theme),
		align: shape.align ?? 'center',
	};
	const box = areaOf(shape);
	const spaceForWords = box.width * SPACE_FOR_WORDS[boxKind] - 2 * BOX_PADDING;
	const width = Math.max(NARROWEST_TEXT, spaceForWords);
	const lines = wrapWords(words, styledWords, width, ruler);
	const height = heightOf(lines, styledWords.fontSize, styledWords.font);
	const x = box.x + (box.width - width) / 2;
	const y = box.y + (box.height - height) / 2;
	return { ...styledWords, lines, wrapsAtWidth: true, area: { x, y, width, height } };
}

function readableColorIn({ fill, hatched }: DrawnShape_Serialize, theme: ThemeStyle): string {
	const { ink, onAccent, paper } = theme;
	if (!fill || hatched) return ink;
	return mostReadableOn(themeColor(fill, theme), [ink, onAccent, paper]) ?? ink;
}
