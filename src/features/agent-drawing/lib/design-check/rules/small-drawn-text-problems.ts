import { SMALLEST_LABEL_TEXT } from '../design-limits';
import type { DrawnSlide, SlideProblem } from '../drawn-slide';
import { quoteWords } from '../quote-words';

export function smallDrawnTextProblems({ texts }: DrawnSlide): SlideProblem[] {
	const smallTexts = texts.filter(
		({ role, fontSize }) => role === 'drawn' && Math.round(fontSize) < SMALLEST_LABEL_TEXT,
	);
	if (smallTexts.length === 0) return [];
	return [
		{
			rule: 'smallText',
			advice: `People at the back can't read ${smallTexts.map(quoteWords).join(', ')}. Use a fontSize of ${SMALLEST_LABEL_TEXT} at least, and 28 or more for sentences.`,
		},
	];
}
