import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { finishBorrowing, markBorrowedToolUsed, startBorrowing } from './borrowed-tool';

const pen = { type: 'freedraw' } as const;

describe('a tool borrowed while its key is held', () => {
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ['performance'] });
		startBorrowing('eraser', 'KeyE', pen);
	});
	afterEach(() => void vi.useRealTimers());

	it('goes back once the key is let go after a stroke', () => {
		markBorrowedToolUsed();
		vi.advanceTimersByTime(300);
		expect(finishBorrowing('KeyE')).toEqual(pen);
	});

	it('stays after a quick tap, even if a stroke had begun', () => {
		markBorrowedToolUsed();
		vi.advanceTimersByTime(299);
		expect(finishBorrowing('KeyE')).toBeNull();
	});

	it('stays after a hold that drew nothing', () => {
		vi.advanceTimersByTime(1000);
		expect(finishBorrowing('KeyE')).toBeNull();
	});

	it('is not given back by another key', () => {
		markBorrowedToolUsed();
		vi.advanceTimersByTime(300);
		expect(finishBorrowing('KeyR')).toBeNull();
		expect(finishBorrowing('KeyE')).toEqual(pen);
	});
});
