export type TextFacts = { characters: number; words: number; lines: number };

const characterSegmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const wordSegmenter = new Intl.Segmenter(undefined, { granularity: 'word' });

/**
 * Characters as people see them (a Khmer cluster or an emoji counts once),
 * words in any script, and lines.
 */
export function textFacts(text: string): TextFacts {
	let characters = 0;
	for (const _ of characterSegmenter.segment(text)) characters++;
	let words = 0;
	for (const segment of wordSegmenter.segment(text)) if (segment.isWordLike) words++;
	return { characters, words, lines: text === '' ? 0 : text.split('\n').length };
}

/** The text indented when it is a JSON object or array, otherwise `null`. */
export function indentedJson(text: string): string | null {
	const trimmed = text.trim();
	if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) return null;
	try {
		return JSON.stringify(JSON.parse(trimmed), null, 2);
	} catch {
		return null;
	}
}
