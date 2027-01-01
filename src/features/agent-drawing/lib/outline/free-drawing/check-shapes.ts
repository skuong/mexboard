import type { DrawnShape_Serialize, OutlineSlide_Serialize } from '@/bindings';
import { shapeProblem } from './check-shape';

const MOST_SHAPES = 200;

export function shapesProblem({ shapes = [], title }: OutlineSlide_Serialize): string | null {
	if (shapes.length > MOST_SHAPES) {
		return `it has ${shapes.length} shapes, and ${MOST_SHAPES} is the most. Draw it with fewer, larger ones.`;
	}
	const shapeIds = shapes.flatMap(({ id }) => id ?? []);
	const repeatedId = shapeIds.find((id, index) => shapeIds.indexOf(id) !== index);
	if (repeatedId) return `two shapes have the id "${repeatedId}".`;
	if (shapes.filter(({ kind }) => kind === 'title').length > 1) return 'it places the title twice.';

	const slideFacts = { shapeIds, hasTitle: Boolean(title?.trim()) };
	for (const [index, shape] of shapes.entries()) {
		const problem = shapeProblem(shape, slideFacts);
		if (problem) return `${describeShape(shape, index)} ${problem}`;
	}
	return null;
}

const describeShape = ({ kind, id }: DrawnShape_Serialize, index: number) =>
	`shape ${index + 1}, the ${kind}${id ? ` "${id}"` : ''},`;
