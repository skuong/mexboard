import type { SlideLayout } from '@/bindings';
import { countWords } from '@/features/presentation/notes/lib/speaking-time';
import { placesOwnTitle } from '../../outline/free-drawing/shape-kinds';
import { isTitleBesideContent } from '../../outline/slide-layout';
import { THEME_STYLES } from '../../outline/theme/slide-themes';
import {
	MOST_TITLE_LINES,
	MOST_TITLE_LINES_BESIDE_CONTENT,
	MOST_TITLE_LINES_BESIDE_PICTURE,
	MOST_TITLE_LINES_PLACED_BY_AGENT,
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
	const mostLines = mostTitleLines({ outline, layout, theme });
	if (lineCount > mostLines) {
		problems.push({
			rule: 'longTitle',
			advice: `The title takes ${lineCount} lines. Shorten it to ${mostLines} at most.`,
		});
	}
	const asksAQuestion = /[?？]$/.test(title);
	if (!startsAPart(layout) && !asksAQuestion && countWords(title) <= MOST_WORDS_IN_A_TOPIC) {
		problems.push({
			rule: 'topicTitle',
			advice: `"${title}" names a topic. Write what the slide says about it, such as "Sync now takes one second" in place of "Sync".`,
		});
	}
	return problems;
}

const startsAPart = (layout: SlideLayout) => layout === 'title' || layout === 'section';

function mostTitleLines({
	outline,
	layout,
	theme,
}: Pick<DrawnSlide, 'outline' | 'layout' | 'theme'>): number {
	if (placesOwnTitle(outline)) return MOST_TITLE_LINES_PLACED_BY_AGENT;
	if (startsAPart(layout) && outline.picture) return MOST_TITLE_LINES_BESIDE_PICTURE;
	if (isTitleBesideContent(layout, THEME_STYLES[theme])) return MOST_TITLE_LINES_BESIDE_CONTENT;
	return MOST_TITLE_LINES;
}
