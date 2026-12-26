import type { Gif } from '@/bindings';

export function gifCellHeight(gif: Gif, columnWidth: number) {
	if (gif.width <= 0) return columnWidth;
	return Math.round((gif.height / gif.width) * columnWidth);
}
