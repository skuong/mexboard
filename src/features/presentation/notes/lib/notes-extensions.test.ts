import { getSchema } from '@tiptap/core';
import { expect, it } from 'vitest';
import { NOTES_EXTENSIONS } from './notes-extensions';

it('cannot hold links, so a click while presenting never opens a page', () => {
	const { marks } = getSchema(NOTES_EXTENSIONS);
	expect(Object.keys(marks)).toContain('bold');
	expect(Object.keys(marks)).not.toContain('link');
});
