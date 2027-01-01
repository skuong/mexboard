import { noParts, type PlacedParts } from '../placed-parts';
import type { ShapePaint } from '../slide-shape';
import { shareInHundred } from './share-in-hundred';

const SQUARES_IN_A_ROW = 10;
const GAP_IN_SQUARES = 0.14;

type Grid = { x: number; y: number; size: number };

export function hundredSquares(
	parts: readonly { value: number; paint: ShapePaint }[],
	grid: Grid,
): PlacedParts {
	const step = grid.size / (SQUARES_IN_A_ROW - GAP_IN_SQUARES);
	const side = step * (1 - GAP_IN_SQUARES);
	const shares = shareInHundred(parts.map(({ value }) => value));
	const partOfEachSquare = shares.flatMap((share, item) => Array<number>(share).fill(item));
	const shapes = partOfEachSquare.map((item, index): PlacedParts['shapes'][number] => {
		const column = index % SQUARES_IN_A_ROW;
		const row = Math.floor(index / SQUARES_IN_A_ROW);
		const square = { x: grid.x + column * step, y: grid.y + row * step, width: side, height: side };
		const shape = { kind: 'rectangle', ...square, ...parts[item]?.paint } as const;
		return { role: 'chart', shape, item, group: 'chart' };
	});
	return { ...noParts(), shapes };
}
