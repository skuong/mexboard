import type { DrawnShape_Serialize } from '@/bindings';

export function linePathProblem(
	{ kind, points = [], from, to, rotation }: DrawnShape_Serialize,
	shapeIds: readonly string[],
): string | null {
	if (rotation) return "can't be turned. Change its points.";
	if (kind === 'line' && (from || to)) return 'has from or to, which only an arrow can have.';
	const unknownId = [from, to].find((id) => id && !shapeIds.includes(id));
	if (unknownId) return `is tied to "${unknownId}", and no shape has that id.`;
	if (from && from === to && points.length === 0) {
		return `starts and ends at "${from}". Give it points to lead it around.`;
	}
	const tiedEnds = [from, to].filter(Boolean);
	if (points.length + tiedEnds.length >= 2) return null;
	return kind === 'arrow' ? 'needs two points, or from and to.' : 'needs two points or more.';
}
