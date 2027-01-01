import type { PartRole } from '../../outline/outline-part';
import {
	BOTTOM_EDGE_KEPT_EMPTY,
	LOWEST_BULLET_ON_AN_EMPTY_SLIDE,
	SLIDE_HEIGHT,
	SLIDE_WIDTH,
	SMALLEST_BODY_TEXT,
	SMALLEST_LABEL_TEXT,
} from '../design-limits';
import type { DrawnSlide, SlideProblem } from '../drawn-slide';
import type { DrawnText } from '../drawn-text';

const LABEL_ROLES: readonly PartRole[] = ['diagram', 'chart', 'drawn'];

export function spaceProblems({ texts }: DrawnSlide): SlideProblem[] {
	const problems: SlideProblem[] = [];
	const diagramTexts = texts.filter(({ role }) => role === 'diagram');
	const bodyTexts = texts.filter(({ role }) => !LABEL_ROLES.includes(role));
	if (bodyTexts.some(({ fontSize }) => isSmaller(fontSize, SMALLEST_BODY_TEXT))) {
		problems.push({
			rule: 'smallText',
			advice:
				"Mexboard had to shrink the text, so people at the back can't read it. Use fewer words or split the slide.",
		});
	}
	if (diagramTexts.some(({ fontSize }) => isSmaller(fontSize, SMALLEST_LABEL_TEXT))) {
		problems.push({
			rule: 'smallText',
			advice:
				"The diagram's text is too small to read from the back. Use fewer shapes, shorter labels, or a direction that fills a wide slide.",
		});
	}
	if (texts.some(isPastEdge)) {
		problems.push({
			rule: 'textPastEdge',
			advice: 'Text runs past the edge of the slide. Use fewer words or split the slide.',
		});
	}
	const bulletBottoms = texts.filter(({ role }) => role === 'bullet').map(({ bottom }) => bottom);
	if (bulletBottoms.length > 0 && Math.max(...bulletBottoms) < LOWEST_BULLET_ON_AN_EMPTY_SLIDE) {
		problems.push({
			rule: 'mostlyEmpty',
			advice:
				"The bullets leave more than half of the slide empty. Show these points as cards with icons, or as a diagram. Don't add words to fill it.",
		});
	}
	return problems;
}

const isSmaller = (fontSize: number, smallest: number) => Math.round(fontSize) < smallest;

const isPastEdge = ({ left, right, top, bottom }: DrawnText) =>
	left < 0 || top < 0 || right > SLIDE_WIDTH || bottom > SLIDE_HEIGHT - BOTTOM_EDGE_KEPT_EMPTY;
