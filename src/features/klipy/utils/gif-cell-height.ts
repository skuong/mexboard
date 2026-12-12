import type { Gif } from '@/bindings';

/** Scales a GIF to the column width, keeping its shape. */
export function gifCellHeight(gif: Gif, columnWidth: number) {
	if (gif.width <= 0) return columnWidth;
	return Math.round((gif.height / gif.width) * columnWidth);
}
