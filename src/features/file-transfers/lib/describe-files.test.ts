import { describe, expect, it } from 'vitest';
import { describeFiles, listDeviceNames } from '@/features/file-transfers/lib/describe-files';

const file = (name: string) => ({ name, size: 1, mimeType: 'text/plain' });

describe('describeFiles', () => {
	it('names one file', () => {
		expect(describeFiles([file('a.txt')])).toBe('a.txt');
	});

	it('counts the rest', () => {
		expect(describeFiles([file('a.txt'), file('b.txt'), file('c.txt')])).toBe('a.txt and 2 more');
	});
});

describe('listDeviceNames', () => {
	it('joins two names', () => {
		expect(listDeviceNames(['Phone', 'Laptop'])).toBe('Phone and Laptop');
	});

	it('counts past two', () => {
		expect(listDeviceNames(['Phone', 'Laptop', 'Tablet'])).toBe('Phone and 2 others');
	});
});
