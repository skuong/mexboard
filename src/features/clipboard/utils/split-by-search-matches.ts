import {
	normalizeSearchQuery,
	ZERO_WIDTH_SPACE,
} from '@/features/clipboard/utils/normalize-search-query';

export type TextPart = { text: string; isMatch: boolean };

/**
 * Lowercases English letters only, the same way the Rust search does, so a
 * part is highlighted exactly when the search counted it as a match. Keeps
 * the length, so positions in the result are positions in `text`.
 */
function lowercaseEnglishLetters(text: string): string {
	return text.replace(/[A-Z]/g, (letter) => letter.toLowerCase());
}

/** Finds the word also where invisible spaces stand between its letters. */
function toWordPattern(word: string): RegExp {
	const letters = Array.from(word, (letter) => letter.replace(/[\\^$.*+?()[\]{}|]/, '\\$&'));
	return new RegExp(letters.join(`${ZERO_WIDTH_SPACE}*`), 'g');
}

/** Start and end of every place where one of the words appears, merged where they overlap. */
function findMatchRanges(text: string, words: string[]): [number, number][] {
	const ranges: [number, number][] = [];
	for (const word of words) {
		const pattern = toWordPattern(word);
		for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
			ranges.push([match.index, match.index + match[0].length]);
			// The next match may start inside this one.
			pattern.lastIndex = match.index + 1;
		}
	}
	ranges.sort((a, b) => a[0] - b[0]);

	const merged: [number, number][] = [];
	for (const [start, end] of ranges) {
		const last = merged[merged.length - 1];
		if (last && start <= last[1]) last[1] = Math.max(last[1], end);
		else merged.push([start, end]);
	}
	return merged;
}

/** Splits `text` into the parts that match a word of `searchQuery` and the parts between them. */
export function splitBySearchMatches(text: string, searchQuery: string): TextPart[] {
	const words = lowercaseEnglishLetters(normalizeSearchQuery(searchQuery))
		.split(' ')
		.filter(Boolean);
	const ranges = findMatchRanges(lowercaseEnglishLetters(text), words);

	const parts: TextPart[] = [];
	let position = 0;
	for (const [start, end] of ranges) {
		if (start > position) parts.push({ text: text.slice(position, start), isMatch: false });
		parts.push({ text: text.slice(start, end), isMatch: true });
		position = end;
	}
	if (position < text.length) parts.push({ text: text.slice(position), isMatch: false });
	return parts;
}
