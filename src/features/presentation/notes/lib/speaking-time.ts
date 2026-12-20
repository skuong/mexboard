/** A comfortable pace for a talk, in words a minute. */
const WORDS_PER_MINUTE = 150;

const wordSegmenter = new Intl.Segmenter(undefined, { granularity: 'word' });

/** Counts words in any language, including ones written without spaces. */
export function countWords(text: string): number {
	let count = 0;
	for (const segment of wordSegmenter.segment(text)) if (segment.isWordLike) count++;
	return count;
}

/** How long the notes take to say, such as "about 15 s" or "about 2 min". */
export function speakingTimeLabel(words: number): string {
	const seconds = Math.max(1, Math.round((words / WORDS_PER_MINUTE) * 60));
	if (seconds < 60) return `about ${seconds} s`;
	return `about ${Math.round(seconds / 60)} min`;
}
