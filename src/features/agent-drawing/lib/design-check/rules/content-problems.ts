import { countWords } from '@/features/presentation/notes/lib/speaking-time';
import { clicksInDrawing } from '../../outline/free-drawing/click-steps';
import {
	MOST_BULLETS,
	MOST_CARDS,
	MOST_CLICKS,
	MOST_STEPS,
	MOST_WORDS_IN_A_BULLET,
	MOST_WORDS_UNDER_THE_TITLE,
} from '../design-limits';
import type { DrawnSlide, SlideProblem } from '../drawn-slide';
import { itemsShownByClick } from '../outline-items';
import { bulletText, countWordsUnderTitle } from '../outline-words';

export function contentProblems({ outline, layout }: DrawnSlide): SlideProblem[] {
	const { bullets = [], cards = [], steps = [], shapes = [], build } = outline;
	const problems: SlideProblem[] = [];
	if (bullets.length > MOST_BULLETS) {
		problems.push({
			rule: 'tooManyBullets',
			advice: `This slide has ${bullets.length} bullets. Keep the ${MOST_BULLETS} that matter most, or split it into two slides.`,
		});
	}
	const longBulletNumbers = bullets.flatMap((bullet, index) =>
		countWords(bulletText(bullet)) > MOST_WORDS_IN_A_BULLET ? [index + 1] : [],
	);
	if (longBulletNumbers.length > 0) {
		problems.push({
			rule: 'longBullet',
			advice: `Shorten these bullets to ${MOST_WORDS_IN_A_BULLET} words or fewer: ${longBulletNumbers.join(', ')}. Say the rest in the notes.`,
		});
	}
	const wordCount = countWordsUnderTitle(outline);
	if (wordCount > MOST_WORDS_UNDER_THE_TITLE) {
		problems.push({
			rule: 'crowdedSlide',
			advice: `There are ${wordCount} words under the title. Keep ${MOST_WORDS_UNDER_THE_TITLE} at most: split the slide, or move detail to the notes.`,
		});
	}
	if (cards.length > MOST_CARDS) {
		problems.push({
			rule: 'tooManyCards',
			advice: `This slide has ${cards.length} cards. Keep ${MOST_CARDS} at most, or split it into two slides.`,
		});
	}
	if (steps.length > MOST_STEPS) {
		problems.push({
			rule: 'tooManySteps',
			advice: `This slide has ${steps.length} steps. Keep ${MOST_STEPS} at most, or split it into two slides.`,
		});
	}
	const itemClicks = build === 'eachBullet' ? itemsShownByClick(outline, layout) : 0;
	const clickCount = itemClicks + clicksInDrawing(shapes);
	if (clickCount > MOST_CLICKS) {
		problems.push({
			rule: 'tooManyClicks',
			advice: `This slide needs ${clickCount} clicks. Show it all at once, or keep ${MOST_CLICKS} points at most.`,
		});
	}
	return problems;
}
