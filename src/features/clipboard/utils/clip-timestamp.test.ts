import { describe, expect, it } from 'vitest';
import { clipTimestampToDate } from '@/features/clipboard/utils/clip-timestamp';

describe('clipTimestampToDate', () => {
	it('reads milliseconds since 1970, as the history stores them', () => {
		expect(clipTimestampToDate('1798034280000')?.toISOString()).toBe('2026-12-23T13:58:00.000Z');
	});

	it('reads the RFC 3339 text of older rows', () => {
		expect(clipTimestampToDate('2026-12-11T10:00:00+00:00')?.toISOString()).toBe(
			'2026-12-11T10:00:00.000Z',
		);
	});

	it('gives nothing for text that is no time', () => {
		expect(clipTimestampToDate('')).toBeNull();
		expect(clipTimestampToDate('soon')).toBeNull();
	});
});
