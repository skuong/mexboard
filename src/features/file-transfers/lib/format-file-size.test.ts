import { describe, expect, it } from 'vitest';
import { formatFileSize } from './format-file-size';

describe('formatFileSize', () => {
	it('shows small files in bytes', () => {
		expect(formatFileSize(512)).toBe('512 B');
	});

	it('keeps one decimal below ten', () => {
		expect(formatFileSize(3_200_000)).toBe('3.2 MB');
		expect(formatFileSize(2_000_000)).toBe('2 MB');
	});

	it('rounds from ten up', () => {
		expect(formatFileSize(840_000)).toBe('840 KB');
		expect(formatFileSize(182_400_000)).toBe('182 MB');
		expect(formatFileSize(5_000_000_000)).toBe('5 GB');
	});
});
