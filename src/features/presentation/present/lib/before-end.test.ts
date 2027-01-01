import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { beforePresentationEnds, runBeforeEndTasks } from './before-end';

describe('work before a presentation ends', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.stubGlobal('window', globalThis);
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it('holds the windows open for at most a second', async () => {
		const forget = beforePresentationEnds(() => new Promise(() => undefined));
		const onEnd = vi.fn();
		void runBeforeEndTasks().then(onEnd);
		await vi.advanceTimersByTimeAsync(999);
		expect(onEnd).not.toHaveBeenCalled();
		await vi.advanceTimersByTimeAsync(1);
		expect(onEnd).toHaveBeenCalledOnce();
		forget();
	});

	it('does not wait out the second once all work is done, even if some of it failed', async () => {
		const tasks = [
			vi.fn().mockRejectedValue(new Error('offline')),
			vi.fn().mockResolvedValue(null),
		];
		const forgetAll = tasks.map(beforePresentationEnds);
		await runBeforeEndTasks();
		for (const task of tasks) expect(task).toHaveBeenCalledOnce();
		for (const forget of forgetAll) forget();
	});
});
