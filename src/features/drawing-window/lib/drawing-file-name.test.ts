import { describe, expect, it } from 'vitest';
import { firstFreeName, timestampDrawingName, toDrawingFileName } from './drawing-file-name';

describe('toDrawingFileName', () => {
	it('adds the extension and trims spaces', () => {
		expect(toDrawingFileName('  Launch plan ')).toBe('Launch plan.excalidraw');
	});

	it('keeps an extension typed in another casing', () => {
		expect(toDrawingFileName('Plan.EXCALIDRAW')).toBe('Plan.EXCALIDRAW');
	});

	it('refuses names that cannot be file names', () => {
		for (const name of ['', '   ', '.', '..', 'a/b', 'what?', '.excalidraw']) {
			expect(toDrawingFileName(name)).toBeNull();
		}
	});
});

describe('timestampDrawingName', () => {
	it('names a drawing after the date and time', () => {
		expect(timestampDrawingName(new Date(2026, 11, 22, 8, 5, 9))).toBe('2026-12-22_08-05-09');
	});
});

describe('firstFreeName', () => {
	it('numbers the name until it finds one not taken', async () => {
		const taken = new Set(['Untitled drawing.excalidraw', 'Untitled drawing 2.excalidraw']);
		const name = await firstFreeName('Untitled drawing', async (file) => taken.has(file));
		expect(name).toBe('Untitled drawing 3');
	});
});
