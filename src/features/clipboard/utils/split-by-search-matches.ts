import {
	normalizeSearchQuery,
	ZERO_WIDTH_SPACE,
} from '@/features/clipboard/utils/normalize-search-query';

export type TextPart = { text: string; isMatch: boolean };

function lowercaseEnglishLetters(text: string): string {
	return text.replace(/[A-Z]/g, (letter) => letter.toLowerCase());
}

function toWordPattern(word: string): RegExp {
	const letters = Array.from(word, (letter) => letter.replace(/[\\^$.*+?()[\]{}|]/, '\\$&'));
	return new RegExp(letters.join(`${ZERO_WIDTH_SPACE}*`), 'g');
}

function findMatchRanges(text: string, words: string[]): [number, number][] {
	const ranges: [number, number][] = [];
	for (const word of words) {
		const pattern = toWordPattern(word);
		for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
			ranges.push([match.index, match.index + match[0].length]);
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
