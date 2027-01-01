import type { DrawnShape_Serialize, DrawnShapeKind, OutlineSlide_Serialize } from '@/bindings';
import { PictureProblem } from '../picture/picture-problem';
import { readPicture } from '../picture/read-picture';
import { isDrawableColor, THEME_COLOR_WORDS } from '../theme/theme-color';

type ShapeField = keyof DrawnShape_Serialize;

const MOST_SHAPES = 200;
const AREA: readonly ShapeField[] = ['x', 'y', 'width', 'height'];
const NEEDED_FIELDS: Record<DrawnShapeKind, readonly ShapeField[]> = {
	rectangle: AREA,
	ellipse: AREA,
	diamond: AREA,
	line: [],
	arrow: [],
	text: ['x', 'y', 'text'],
	title: ['x', 'y'],
	picture: [...AREA, 'drawing'],
	icon: ['x', 'y', 'width', 'icon'],
};
const CANT_TURN: readonly DrawnShapeKind[] = ['picture', 'icon', 'arrow'];

export function shapesProblem({ shapes = [], title }: OutlineSlide_Serialize): string | null {
	if (shapes.length > MOST_SHAPES) {
		return `it has ${shapes.length} shapes, and ${MOST_SHAPES} is the most. Draw it with fewer, larger ones.`;
	}
	const ids = shapes.flatMap(({ id }) => id ?? []);
	const repeatedId = ids.find((id, index) => ids.indexOf(id) !== index);
	if (repeatedId) return `two shapes have the id "${repeatedId}".`;
	if (shapes.filter(({ kind }) => kind === 'title').length > 1) return 'it places the title twice.';
	for (const [index, shape] of shapes.entries()) {
		const problem = shapeProblem(shape, ids, Boolean(title?.trim()));
		if (problem) return `${nameOf(shape, index)} ${problem}`;
	}
	return null;
}

const nameOf = ({ kind, id }: DrawnShape_Serialize, index: number) =>
	`shape ${index + 1}, the ${kind}${id ? ` "${id}"` : ''},`;

function shapeProblem(
	shape: DrawnShape_Serialize,
	ids: readonly string[],
	hasTitle: boolean,
): string | null {
	const { kind, width, height, drawing, rotation, click } = shape;
	const missing = NEEDED_FIELDS[kind].filter((field) => (shape[field] ?? '') === '');
	if (missing.length > 0) return `needs ${missing.join(', ')}.`;
	if ((width ?? 1) <= 0 || (height ?? 1) <= 0) return 'needs a width and height above zero.';
	const unknownColor = [shape.color, shape.fill, shape.stroke].find(
		(color) => color && !isDrawableColor(color),
	);
	if (unknownColor) {
		return `has the color "${unknownColor}". Use ${THEME_COLOR_WORDS.join(', ')}, or a hex color such as "#2f9e44".`;
	}
	if (kind === 'title' && !hasTitle) {
		return "needs the slide to have a title, since that's its text.";
	}
	if (click === 0) return 'counts clicks from 1. Leave click out to show it from the start.';
	if (kind === 'line' || kind === 'arrow') return pathProblem(shape, ids);
	if (rotation && CANT_TURN.includes(kind)) return "can't be turned. Turn it inside its drawing.";
	return kind === 'picture' ? pictureProblem(drawing ?? '') : null;
}

function pathProblem(
	{ kind, points = [], from, to, rotation }: DrawnShape_Serialize,
	ids: readonly string[],
): string | null {
	if (rotation) return "can't be turned. Change its points.";
	if (kind === 'line' && (from || to)) return 'has from or to, which only an arrow can have.';
	const unknownId = [from, to].find((id) => id && !ids.includes(id));
	if (unknownId) return `is tied to "${unknownId}", and no shape has that id.`;
	if (from && from === to && points.length === 0) {
		return `starts and ends at "${from}". Give it points to lead it around.`;
	}
	const ends = points.length + Number(Boolean(from)) + Number(Boolean(to));
	if (ends >= 2) return null;
	return kind === 'arrow' ? 'needs two points, or from and to.' : 'needs two points or more.';
}

function pictureProblem(drawing: string): string | null {
	try {
		readPicture(drawing);
		return null;
	} catch (error) {
		if (error instanceof PictureProblem) return `isn't right: ${error.message}`;
		throw error;
	}
}
