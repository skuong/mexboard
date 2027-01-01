import { isBoxKind } from '../../outline/free-drawing/shape-kinds';
import { contrastBetween } from '../../outline/theme/contrast';
import { THEME_STYLES } from '../../outline/theme/slide-themes';
import { themeColor } from '../../outline/theme/theme-color';
import { LOWEST_CONTRAST } from '../design-limits';
import type { DrawnSlide, SlideProblem } from '../drawn-slide';
import { type DrawnText, edgesOfWords } from '../drawn-text';
import { coversPoint } from '../placed-shape';
import { quoteWords } from '../quote-words';

export function lowContrastProblems(slide: DrawnSlide): SlideProblem[] {
	if (!slide.outline.shapes?.length) return [];
	const faintTexts = slide.texts.filter(
		(text) => (text.role === 'drawn' || text.role === 'title') && isFaint(text, slide),
	);
	if (faintTexts.length === 0) return [];
	return [
		{
			rule: 'lowContrast',
			advice: `The color of ${faintTexts.map(quoteWords).join(', ')} is too close to what's behind it. Use ink on light shapes, and onAccent or a light color on dark ones.`,
		},
	];
}

function isFaint(text: DrawnText, slide: DrawnSlide): boolean {
	const colorBehind = colorBehindWords(text, slide);
	const contrast = colorBehind && contrastBetween(text.color, colorBehind);
	return typeof contrast === 'number' && contrast < LOWEST_CONTRAST;
}

function colorBehindWords(
	text: DrawnText,
	{ placedShapes, theme }: Pick<DrawnSlide, 'placedShapes' | 'theme'>,
): string | null {
	const { left, right, top, bottom } = edgesOfWords(text);
	const middle = { x: (left + right) / 2, y: (top + bottom) / 2 };
	const filledShapesBehind = placedShapes.filter(
		(shape) => shape.isFilled && shape.paintedAt < text.paintedAt && coversPoint(shape, middle),
	);
	const nearestShape = filledShapesBehind.at(-1);
	if (!nearestShape) return themeColor('background', THEME_STYLES[theme]);
	return isBoxKind(nearestShape.type) ? nearestShape.plainFill : null;
}
