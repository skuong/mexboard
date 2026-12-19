import { describe, expect, it } from 'vitest';
import {
	elapsedMs,
	formatElapsed,
	resetTimer,
	startTimer,
	togglePause,
} from './presentation-timer';

describe('presentation timer', () => {
	it('counts from the start', () => {
		expect(elapsedMs(startTimer(1_000), 61_000)).toBe(60_000);
	});

	it('stops counting while paused and goes on from there', () => {
		const paused = togglePause(startTimer(0), 10_000);
		expect(elapsedMs(paused, 50_000)).toBe(10_000);
		const resumed = togglePause(paused, 50_000);
		expect(elapsedMs(resumed, 55_000)).toBe(15_000);
	});

	it('resets to zero and keeps its pause', () => {
		expect(elapsedMs(resetTimer(startTimer(0), 9_000), 12_000)).toBe(3_000);
		const paused = togglePause(startTimer(0), 5_000);
		expect(elapsedMs(resetTimer(paused, 9_000), 20_000)).toBe(0);
	});

	it('shows minutes and seconds', () => {
		expect(formatElapsed(252_400)).toBe('4:12');
		expect(formatElapsed(0)).toBe('0:00');
	});
});
