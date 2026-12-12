import { describe, expect, it } from 'vitest';
import { fitColumns } from '@/features/icons/hooks/use-grid-columns';

describe('fitColumns', () => {
	it('fits six 52px tiles with 8px gaps in the 368px Icons tab', () => {
		const { columnCount, cellWidth } = fitColumns(368, 52, 8);
		expect(columnCount).toBe(6);
		expect(cellWidth).toBeCloseTo(54.67, 1);
	});

	it('fits four logo cards in the same width', () => {
		expect(fitColumns(368, 80, 10).columnCount).toBe(4);
	});

	it('keeps one column before the width is known or when it is tiny', () => {
		expect(fitColumns(0, 52, 8)).toEqual({ columnCount: 1, cellWidth: 52 });
		expect(fitColumns(30, 52, 8).columnCount).toBe(1);
	});
});
