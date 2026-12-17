import { describe, expect, it } from 'vitest';
import { toTabSettings } from '@/features/tab/lib/to-tab-settings';

describe('toTabSettings', () => {
	it('keeps the shown order and puts hidden tabs after it', () => {
		expect(toTabSettings(['gif', 'clipboard'])).toEqual([
			{ value: 'gif', isShown: true },
			{ value: 'clipboard', isShown: true },
			{ value: 'emoji', isShown: false },
			{ value: 'icons', isShown: false },
			{ value: 'draw', isShown: false },
		]);
	});

	it('always shows the clipboard tab', () => {
		expect(toTabSettings(['emoji']).slice(0, 2)).toEqual([
			{ value: 'emoji', isShown: true },
			{ value: 'clipboard', isShown: true },
		]);
	});
});
