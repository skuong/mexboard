import { describe, expect, it } from 'vitest';
import { describeSavingStatus } from '@/features/clipboard/utils/describe-saving-status';

describe('describeSavingStatus', () => {
	it('gives only the time for a pause that ends today', () => {
		const todayAtNoon = new Date();
		todayAtNoon.setHours(12, 0, 0, 0);
		expect(describeSavingStatus({ kind: 'pausedUntil', untilMs: todayAtNoon.getTime() })).toBe(
			'Paused until 12:00 PM',
		);
	});

	it('names the other states in plain words', () => {
		expect(describeSavingStatus({ kind: 'saving' })).toBe('New copies are added to your history');
		expect(describeSavingStatus({ kind: 'pausedUntilResumed' })).toBe(
			'Paused until you turn it back on',
		);
		expect(describeSavingStatus({ kind: 'skippingNextCopy' })).toBe(
			"Your next copy won't be saved",
		);
	});
});
