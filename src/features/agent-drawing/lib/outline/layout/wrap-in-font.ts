import type { TextRuler } from '../text-ruler';
import type { SlideFont } from '../theme/slide-font';
import type { WrapText } from './placed-parts';

export function wrapInFont(font: SlideFont, ruler: TextRuler): WrapText {
	return (text, fontSize, maxWidth) => ruler.wrap(text, fontSize, maxWidth, font);
}
