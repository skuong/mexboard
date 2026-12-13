import { describe, expect, it } from 'vitest';
import { formatMinutesAndSeconds } from '@/features/sync-encryption/hooks/use-seconds-left';

describe('formatMinutesAndSeconds', () => {
	it('pads the seconds', () => {
		expect(formatMinutesAndSeconds(582)).toBe('9:42');
		expect(formatMinutesAndSeconds(65)).toBe('1:05');
		expect(formatMinutesAndSeconds(0)).toBe('0:00');
	});
});
