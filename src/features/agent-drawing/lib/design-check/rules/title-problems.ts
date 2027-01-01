import { countWords } from '@/features/presentation/notes/lib/speaking-time';
import { MOST_TITLE_LINES, MOST_WORDS_IN_A_TOPIC } from '../design-limits';
import type { DrawnSlide, SlideProblem } from '../drawn-slide';

export function titleProblems({ outline, layout, texts }: DrawnSlide): SlideProblem[] {
	const title = outline.title?.trim();
	if (!title) {
		return [
			{
				rule: 'missingTitle',
				advice: "This slide has no title. Write the slide's point as a short claim.",
			},
		];
	}
	const problems: SlideProblem[] = [];
	const drawnTitle = texts.find(({ role }) => role === 'title')?.text ?? '';
	const lineCount = drawnTitle.split('\n').length;
	if (lineCount > MOST_TITLE_LINES) {
		problems.push({
			rule: 'longTitle',
			advice: `The title takes ${lineCount} lines. Shorten it to ${MOST_TITLE_LINES} at most.`,
		});
	}
	const startsAPart = layout === 'title' || layout === 'section';
	const asksAQuestion = /[?？]$/.test(title);
	if (!startsAPart && !asksAQuestion && countWords(title) <= MOST_WORDS_IN_A_TOPIC) {
		problems.push({
			rule: 'topicTitle',
			advice: `"${title}" names a topic. Write what the slide says about it, such as "Sync now takes one second" in place of "Sync".`,
		});
	}
	return problems;
}
