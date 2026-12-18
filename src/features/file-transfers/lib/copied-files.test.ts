import { describe, expect, it } from 'vitest';
import type { Clipboard } from '@/bindings';
import { COPIED_FILES_MIME, copiedFilePaths, fileNameOf, isCopiedFiles } from './copied-files';

function itemWith(content: string | null, mime: string | null): Clipboard {
	return { content, mime } as Clipboard;
}

describe('copied files', () => {
	it('tells copied files from text', () => {
		expect(isCopiedFiles(itemWith('/home/me/a.pdf', COPIED_FILES_MIME))).toBe(true);
		expect(isCopiedFiles(itemWith('/home/me/a.pdf', null))).toBe(false);
	});

	it('reads one path per line', () => {
		const item = itemWith('/home/me/Trip photo.jpg\n/home/me/notes.md', COPIED_FILES_MIME);
		expect(copiedFilePaths(item)).toEqual(['/home/me/Trip photo.jpg', '/home/me/notes.md']);
	});

	it('names files from Linux, macOS and Windows paths', () => {
		expect(fileNameOf('/home/me/Trip photo.jpg')).toBe('Trip photo.jpg');
		expect(fileNameOf('C:\\Users\\me\\Q4 report.pdf')).toBe('Q4 report.pdf');
	});
});
