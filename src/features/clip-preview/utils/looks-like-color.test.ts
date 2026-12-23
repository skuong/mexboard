import { describe, expect, it } from 'vitest';
import { looksLikeColor } from '@/features/clip-preview/utils/looks-like-color';

describe('looksLikeColor', () => {
	it('knows hex and functional colors', () => {
		expect(looksLikeColor('#3b82f6')).toBe(true);
		expect(looksLikeColor(' #fff ')).toBe(true);
		expect(looksLikeColor('rgb(59, 130, 246)')).toBe(true);
		expect(looksLikeColor('hsl(217 91% 60%)')).toBe(true);
	});

	it('leaves other text alone', () => {
		expect(looksLikeColor('#hashtag')).toBe(false);
		expect(looksLikeColor('#12345')).toBe(false);
		expect(looksLikeColor('blue sky')).toBe(false);
		expect(looksLikeColor('#3b82f6 is the accent')).toBe(false);
	});
});
