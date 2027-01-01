import type { TextRuler } from '../text-ruler';
import type { SlideFont } from '../theme/slide-font';

type WordStyle = { fontSize: number; font: SlideFont };

export function wrapWords(
	words: string,
	{ fontSize, font }: WordStyle,
	maxWidth: number,
	ruler: TextRuler,
): string[] {
	if (font === 'code') return words.replace(/\t/g, '  ').split('\n');
	return ruler.wrap(words, fontSize, maxWidth, font);
}
