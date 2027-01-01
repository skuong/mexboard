import type { DrawnShape_Serialize, DrawnShapeKind } from '@/bindings';
import { findPictureProblem } from '../picture/find-picture-problem';
import { readPicture } from '../picture/read-picture';
import { isDrawableColor, THEME_COLOR_WORDS } from '../theme/theme-color';
import { linePathProblem } from './check-line-path';

type ShapeField = keyof DrawnShape_Serialize;
type SlideFacts = { shapeIds: readonly string[]; hasTitle: boolean };

const AREA_FIELDS: readonly ShapeField[] = ['x', 'y', 'width', 'height'];
const NEEDED_FIELDS: Record<DrawnShapeKind, readonly ShapeField[]> = {
	rectangle: AREA_FIELDS,
	ellipse: AREA_FIELDS,
	diamond: AREA_FIELDS,
	line: [],
	arrow: [],
	text: ['x', 'y', 'text'],
	title: ['x', 'y'],
	picture: [...AREA_FIELDS, 'drawing'],
	icon: ['x', 'y', 'width', 'icon'],
};

export function shapeProblem(
	shape: DrawnShape_Serialize,
	{ shapeIds, hasTitle }: SlideFacts,
): string | null {
	const problem =
		missingFieldsProblem(shape) ?? sizeProblem(shape) ?? colorProblem(shape) ?? clickProblem(shape);
	if (problem) return problem;
	switch (shape.kind) {
		case 'title':
			return hasTitle ? null : "needs the slide to have a title, since that's its text.";
		case 'line':
		case 'arrow':
			return linePathProblem(shape, shapeIds);
		case 'icon':
			return turnedDrawingProblem(shape);
		case 'picture':
			return turnedDrawingProblem(shape) ?? drawingProblem(shape);
		default:
			return null;
	}
}

function missingFieldsProblem(shape: DrawnShape_Serialize): string | null {
	const missingFields = NEEDED_FIELDS[shape.kind].filter((field) => (shape[field] ?? '') === '');
	return missingFields.length > 0 ? `needs ${missingFields.join(', ')}.` : null;
}

function sizeProblem({ width, height }: DrawnShape_Serialize): string | null {
	const hasSize = (width ?? 1) > 0 && (height ?? 1) > 0;
	return hasSize ? null : 'needs a width and height above zero.';
}

function colorProblem({ color, fill, stroke }: DrawnShape_Serialize): string | null {
	const unknownColor = [color, fill, stroke].find((name) => name && !isDrawableColor(name));
	if (!unknownColor) return null;
	return `has the color "${unknownColor}". Use ${THEME_COLOR_WORDS.join(', ')}, or a hex color such as "#2f9e44".`;
}

function clickProblem({ click }: DrawnShape_Serialize): string | null {
	return click === 0 ? 'counts clicks from 1. Leave click out to show it from the start.' : null;
}

function turnedDrawingProblem({ rotation }: DrawnShape_Serialize): string | null {
	return rotation ? "can't be turned. Turn it inside its drawing." : null;
}

function drawingProblem({ drawing }: DrawnShape_Serialize): string | null {
	const problem = findPictureProblem(() => {
		readPicture(drawing ?? '');
		return null;
	});
	return problem && `isn't right: ${problem}`;
}
