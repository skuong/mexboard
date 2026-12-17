import { describe, expect, it } from 'vitest';
import { formatLastSeen } from '@/features/devices/lib/format-last-seen';

const NOW = Date.UTC(2026, 11, 17, 12);
const MINUTE = 60_000;

describe('formatLastSeen', () => {
	it('says just now under a minute', () => {
		expect(formatLastSeen(NOW - 30_000, NOW)).toBe('Seen just now');
	});

	it('counts minutes, hours and days', () => {
		expect(formatLastSeen(NOW - MINUTE, NOW)).toBe('Seen 1 minute ago');
		expect(formatLastSeen(NOW - 5 * 60 * MINUTE, NOW)).toBe('Seen 5 hours ago');
		expect(formatLastSeen(NOW - 3 * 24 * 60 * MINUTE, NOW)).toBe('Seen 3 days ago');
	});

	it('treats a time in the future as just now', () => {
		expect(formatLastSeen(NOW + MINUTE, NOW)).toBe('Seen just now');
	});
});
