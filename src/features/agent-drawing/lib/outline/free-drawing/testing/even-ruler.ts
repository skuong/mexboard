import type { TextRuler } from '../../text-ruler';

const LETTER_WIDTH = 0.5;

const widthOf = (text: string, fontSize: number) => text.length * fontSize * LETTER_WIDTH;

function wrap(text: string, fontSize: number, maxWidth: number): string[] {
	const lines: string[] = [];
	for (const word of text.split(' ')) {
		const longer = [lines.at(-1), word].filter(Boolean).join(' ');
		const fits = lines.length > 0 && widthOf(longer, fontSize) <= maxWidth;
		if (fits) lines.splice(-1, 1, longer);
		else lines.push(word);
	}
	return lines;
}

export const evenRuler: TextRuler = { widthOf, wrap };
