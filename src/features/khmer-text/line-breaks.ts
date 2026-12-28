const KHMER = /\p{Script=Khmer}/u;
/** Joins the next consonant under the one before it, as in ស្រី. */
const STACKING_SIGN = '\u17D2';
/** What the Khmer keyboard's space bar types: a place to break, with no width. */
const ZERO_WIDTH_SPACE = '\u200B';
const STAYS_WITH_NEXT_WORD = /[\p{Ps}\p{Pi}]$/u;
const ONLY_PUNCTUATION = /^[\p{P}\p{S}]+$/u;

const khmerWords = new Intl.Segmenter('km', { granularity: 'word' });
const khmerLetters = new Intl.Segmenter('km', { granularity: 'grapheme' });

export const hasKhmer = (text: string) => KHMER.test(text);

/** Khmer puts no spaces between words, so a dictionary finds where a line may end. */
export function splitKhmerWords(run: string): string[] {
	if (!hasKhmer(run)) return [run];
	return joinWhere(segmentsOf(khmerWords, run), belongTogether);
}

/** Letters with their vowels, signs and stacked consonants, which can't be drawn apart. */
export function splitKhmerLetters(word: string): string[] {
	if (!hasKhmer(word)) return Array.from(word);
	return joinWhere(segmentsOf(khmerLetters, word), (before) => before.endsWith(STACKING_SIGN));
}

const segmentsOf = (segmenter: Intl.Segmenter, text: string) =>
	Array.from(segmenter.segment(text), ({ segment }) => segment);

/** Keeps brackets and quotes with their word, and ។ and ៗ off the start of a line. */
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
