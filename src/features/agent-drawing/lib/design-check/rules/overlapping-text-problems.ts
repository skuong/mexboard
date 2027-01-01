import type { DrawnSlide, SlideProblem } from '../drawn-slide';
import { type DrawnText, edgesOfWords } from '../drawn-text';
import { quoteWords } from '../quote-words';

const EMPTY_SHARE_OF_A_LINE = 0.25;

export function overlappingTextProblems({ texts }: DrawnSlide): SlideProblem[] {
	const levelTexts = texts.filter(({ isTurned }) => !isTurned);
	for (const drawnText of levelTexts.filter(({ role }) => role === 'drawn')) {
		const overlappedText = levelTexts.find(
			(otherText) => otherText !== drawnText && wordsOverlap(drawnText, otherText),
		);
		if (overlappedText) return [overlapProblem(drawnText, overlappedText)];
	}
	return [];
}

function overlapProblem(drawnText: DrawnText, overlappedText: DrawnText): SlideProblem {
	return {
		rule: 'overlappingText',
		advice: `${quoteWords(drawnText)} and ${quoteWords(overlappedText)} overlap. Move one of them, or give it a smaller width or fontSize.`,
	};
}

function wordsOverlap(firstText: DrawnText, secondText: DrawnText): boolean {
	const first = edgesOfWords(firstText);
	const second = edgesOfWords(secondText);
	const sharedWidth = Math.min(first.right, second.right) - Math.max(first.left, second.left);
	const sharedHeight = Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top);
	const emptyHeight = Math.min(firstText.fontSize, secondText.fontSize) * EMPTY_SHARE_OF_A_LINE;
	return sharedWidth > 0 && sharedHeight > emptyHeight;
}
