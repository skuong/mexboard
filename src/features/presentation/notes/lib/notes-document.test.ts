import { describe, expect, it } from 'vitest';
import { notesSettings, plainTextToNotes, readNotesDocument } from './notes-document';
import { notesPlainText } from './notes-plain-text';

const boldHello = {
	type: 'doc',
	content: [
		{ type: 'paragraph', content: [{ type: 'text', text: 'Hello', marks: [{ type: 'bold' }] }] },
	],
};

describe('plain notes from older files', () => {
	it('become one paragraph per line, blank lines included', () => {
		expect(plainTextToNotes('Hi\n\nBye')).toEqual({
			type: 'doc',
			content: [
				{ type: 'paragraph', content: [{ type: 'text', text: 'Hi' }] },
				{ type: 'paragraph' },
				{ type: 'paragraph', content: [{ type: 'text', text: 'Bye' }] },
			],
		});
	});

	it('come back as the same text', () => {
		for (const text of ['', 'One line', 'Two\nlines', '\nStarts blank', 'Gap\n\nbetween']) {
			expect(notesPlainText(plainTextToNotes(text))).toBe(text);
		}
	});

	it('open in the editor when a slide has no formatted notes', () => {
		expect(readNotesDocument({ notes: 'Say hi', richNotes: null })).toEqual(
			plainTextToNotes('Say hi'),
		);
	});
});

describe('formatted notes', () => {
	it('open as saved', () => {
		expect(readNotesDocument(notesSettings(boldHello))).toEqual(boldHello);
	});

	it('save their plain text next to them', () => {
		expect(notesSettings(boldHello)).toEqual({ notes: 'Hello', richNotes: boldHello });
	});

	it('give way to plain text that an older version changed', () => {
		const stored = { notes: 'Hello again', richNotes: boldHello };
		expect(readNotesDocument(stored)).toEqual(plainTextToNotes('Hello again'));
	});

	it('give way to the plain text when they hold something the editor cannot show', () => {
		const unknown = { type: 'doc', content: [{ type: 'image', attrs: { src: 'x.png' } }] };
		expect(readNotesDocument({ notes: 'Fallback', richNotes: unknown })).toEqual(
			plainTextToNotes('Fallback'),
		);
	});
});
