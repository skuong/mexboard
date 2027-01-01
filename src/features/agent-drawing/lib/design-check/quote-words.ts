import type { DrawnText } from './drawn-text';

const LONGEST_QUOTE = 30;

export function quoteWords({ text }: DrawnText): string {
	const words = text.replace(/\n/g, ' ');
	const isLong = words.length > LONGEST_QUOTE;
	return isLong ? `"${words.slice(0, LONGEST_QUOTE).trim()}…"` : `"${words}"`;
}
