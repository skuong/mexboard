import { countWords } from '@/features/presentation/notes/lib/speaking-time';
import { isTitleBesideContent } from '../../outline/slide-layout';
import { THEME_STYLES } from '../../outline/theme/slide-themes';
import {
	MOST_TITLE_LINES,
	MOST_TITLE_LINES_BESIDE_CONTENT,
	MOST_WORDS_IN_A_TOPIC,
} from '../design-limits';
import type { DrawnSlide, SlideProblem } from '../drawn-slide';

export function titleProblems({ outline, layout, theme, texts }: DrawnSlide): SlideProblem[] {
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
	const mostLines = isTitleBesideContent(layout, THEME_STYLES[theme])
		? MOST_TITLE_LINES_BESIDE_CONTENT
		: MOST_TITLE_LINES;
	if (lineCount > mostLines) {
		problems.push({
			rule: 'longTitle',
			advice: `The title takes ${lineCount} lines. Shorten it to ${mostLines} at most.`,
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
