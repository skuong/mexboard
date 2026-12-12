import { describe, expect, it } from 'vitest';
import type { Gif } from '@/bindings';
import { gifCellHeight } from '@/features/klipy/utils/gif-cell-height';

function gifSized(width: number, height: number): Gif {
	return {
		slug: 'gif',
		title: 'gif',
		width,
		height,
		stillUrl: '',
		previewUrl: null,
		fileUrl: '',
		blurPreview: null,
	};
}

describe('gifCellHeight', () => {
	it('keeps the GIF’s shape at the column width', () => {
		expect(gifCellHeight(gifSized(200, 100), 120)).toBe(60);
		expect(gifCellHeight(gifSized(100, 150), 120)).toBe(180);
	});

	it('uses a square cell when KLIPY gives no width', () => {
		expect(gifCellHeight(gifSized(0, 100), 120)).toBe(120);
	});
});
