const KHMER = /\p{Script=Khmer}/u;
const KHMER_STACKING_SIGN = '\u17D2';
const ZERO_WIDTH_SPACE = '\u200B';
const STAYS_WITH_NEXT_WORD = /[\p{Ps}\p{Pi}]$/u;
const ONLY_PUNCTUATION = /^[\p{P}\p{S}]+$/u;

const khmerWords = new Intl.Segmenter('km', { granularity: 'word' });
const khmerLetters = new Intl.Segmenter('km', { granularity: 'grapheme' });

export const hasKhmer = (text: string) => KHMER.test(text);

export function splitKhmerWords(run: string): string[] {
	if (!hasKhmer(run)) return [run];
	return joinWhere(segmentsOf(khmerWords, run), belongTogether);
}

export function splitKhmerLetters(word: string): string[] {
	if (!hasKhmer(word)) return Array.from(word);
	return joinWhere(segmentsOf(khmerLetters, word), (before) =>
		before.endsWith(KHMER_STACKING_SIGN),
	);
}

const segmentsOf = (segmenter: Intl.Segmenter, text: string) =>
	Array.from(segmenter.segment(text), ({ segment }) => segment);

function belongTogether(before: string, next: string): boolean {
	if (next === ZERO_WIDTH_SPACE) return true;
	if (STAYS_WITH_NEXT_WORD.test(before) || ONLY_PUNCTUATION.test(before)) return true;
	return startsWithClosingMark(next);
}

function startsWithClosingMark(segment: string): boolean {
	return /^[\u17D4-\u17DA\p{Pe}\p{Pf}\p{Po}]/u.test(segment);
}

function joinWhere(segments: string[], shouldJoin: (before: string, next: string) => boolean) {
	return segments.reduce<string[]>((joined, segment) => {
		const before = joined.at(-1);
		if (before !== undefined && shouldJoin(before, segment)) {
			joined[joined.length - 1] = before + segment;
		} else {
			joined.push(segment);
		}
		return joined;
	}, []);
}
