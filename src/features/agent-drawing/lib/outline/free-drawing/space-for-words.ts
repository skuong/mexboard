import type { BoxKind } from './shape-kinds';

export const SPACE_FOR_WORDS: Record<BoxKind, number> = {
	rectangle: 1,
	ellipse: 0.7,
	diamond: 0.5,
};
