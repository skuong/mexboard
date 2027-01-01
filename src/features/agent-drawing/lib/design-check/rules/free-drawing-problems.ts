import { isBoxKind } from '../../outline/free-drawing/shape-kinds';
import { SPACE_FOR_WORDS } from '../../outline/free-drawing/space-for-words';
import { contrastBetween } from '../../outline/theme/contrast';
import { THEME_STYLES } from '../../outline/theme/slide-themes';
import { LOWEST_CONTRAST, SMALLEST_LABEL_TEXT } from '../design-limits';
import type { DrawnSlide, SlideProblem } from '../drawn-slide';
import { type DrawnText, edgesOfWords, usualWidthOfWords } from '../drawn-text';
import { covers, type PlacedShape } from '../placed-shape';

const WHITE = '#ffffff';
const LINE_SPACING_SHARE = 0.25;
const LONGEST_QUOTE = 30;

export function freeDrawingProblems(slide: DrawnSlide): SlideProblem[] {
	if (!slide.outline.shapes?.length) return [];
	const drawnTexts = slide.texts.filter(({ role }) => role === 'drawn');
	return [
		...smallText(drawnTexts),
		...overlappingText(slide.texts),
		...textPastShape(drawnTexts, slide.placedShapes),
		...lowContrast(slide),
	];
}

function smallText(texts: readonly DrawnText[]): SlideProblem[] {
	const small = texts.filter(({ fontSize }) => Math.round(fontSize) < SMALLEST_LABEL_TEXT);
	if (small.length === 0) return [];
	return [
		{
			rule: 'smallText',
			advice: `People at the back can't read ${quoted(small)}. Use a fontSize of ${SMALLEST_LABEL_TEXT} at least, and 28 or more for sentences.`,
		},
	];
}

function overlappingText(texts: readonly DrawnText[]): SlideProblem[] {
	const level = texts.filter(({ isTurned }) => !isTurned);
	const pair = level
		.flatMap((one, index) => level.slice(index + 1).map((other) => [one, other]))
		.find(
			([one, other]) =>
				one && other && [one.role, other.role].includes('drawn') && wordsOverlap(one, other),
		);
	if (!pair) return [];
	return [
		{
			rule: 'overlappingText',
			advice: `${quoted(pair, ' and ')} overlap. Move one of them, or give it a smaller width or fontSize.`,
		},
	];
}

function wordsOverlap(one: DrawnText, other: DrawnText): boolean {
	const [first, second] = [edgesOfWords(one), edgesOfWords(other)];
	const spacing = Math.min(one.fontSize, other.fontSize) * LINE_SPACING_SHARE;
	const sharedWidth = Math.min(first.right, second.right) - Math.max(first.left, second.left);
	const sharedHeight = Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top);
	return sharedWidth > 0 && sharedHeight > spacing;
}

function textPastShape(
	texts: readonly DrawnText[],
	placedShapes: readonly PlacedShape[],
): SlideProblem[] {
	const tooLarge = texts.filter((text) => {
		const box = placedShapes.find(({ id }) => id === text.boxId);
		if (!box) return false;
		const { type, edges } = box;
		const space = isBoxKind(type) ? SPACE_FOR_WORDS[type] : 1;
		const isTooTall = text.bottom - text.top > (edges.bottom - edges.top) * space;
		const isTooWide = usualWidthOfWords(text) > (edges.right - edges.left) * space;
		return isTooTall || isTooWide;
	});
	if (tooLarge.length === 0) return [];
	return [
		{
			rule: 'textPastShape',
			advice: `${quoted(tooLarge)} doesn't fit inside its shape. Use fewer words, a larger shape or a smaller fontSize.`,
		},
	];
}

function lowContrast({ texts, placedShapes, theme }: DrawnSlide): SlideProblem[] {
	const background = THEME_STYLES[theme].background ?? WHITE;
	const placedByAgent = texts.filter(({ role }) => role === 'drawn' || role === 'title');
	const hardToRead = placedByAgent.filter((text) => {
		const colorBehind = colorBehindWords(text, placedShapes, background);
		if (!colorBehind) return false;
		const contrast = contrastBetween(text.color, colorBehind);
		return contrast !== null && contrast < LOWEST_CONTRAST;
	});
	if (hardToRead.length === 0) return [];
	return [
		{
			rule: 'lowContrast',
			advice: `The color of ${quoted(hardToRead)} is too close to what's behind it. Use ink on light shapes, and onAccent or a light color on dark ones.`,
		},
	];
}

function colorBehindWords(
	text: DrawnText,
	placedShapes: readonly PlacedShape[],
	background: string,
): string | null {
	const { left, right, top, bottom } = edgesOfWords(text);
	const [middleX, middleY] = [(left + right) / 2, (top + bottom) / 2];
	const behind = placedShapes
		.filter(
			(shape) =>
				shape.isFilled && shape.paintedAt < text.paintedAt && covers(shape, middleX, middleY),
		)
		.at(-1);
	if (!behind) return background;
	return isBoxKind(behind.type) ? behind.plainFill : null;
}

function quoted(texts: readonly (DrawnText | undefined)[], between = ', '): string {
	return texts
		.flatMap((text) => (text ? `"${shortened(text.text.replace(/\n/g, ' '))}"` : []))
		.join(between);
}

const shortened = (words: string) =>
	words.length > LONGEST_QUOTE ? `${words.slice(0, LONGEST_QUOTE).trim()}…` : words;
