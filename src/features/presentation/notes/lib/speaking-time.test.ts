import { describe, expect, it } from 'vitest';
import { countWords, speakingTimeLabel } from './speaking-time';

describe('countWords', () => {
	it('counts words and skips punctuation and bullets', () => {
		expect(countWords('• Welcome, everyone!\nCopy history')).toBe(4);
		expect(countWords('')).toBe(0);
	});
});

describe('speakingTimeLabel', () => {
	it('gives seconds under a minute and minutes after', () => {
		expect(speakingTimeLabel(34)).toBe('about 14 s');
		expect(speakingTimeLabel(1)).toBe('about 1 s');
		expect(speakingTimeLabel(300)).toBe('about 2 min');
	});
});
