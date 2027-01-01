import { getSchema, type JSONContent } from '@tiptap/core';
import { Node } from '@tiptap/pm/model';
import type { SlideSettings } from '../../model/slide-settings';
import { NOTES_EXTENSIONS } from './notes-extensions';
import { notesPlainText } from './notes-plain-text';

const notesSchema = getSchema(NOTES_EXTENSIONS);

type StoredNotes = Pick<SlideSettings, 'notes' | 'richNotes'>;

export function readNotesDocument(settings: StoredNotes): JSONContent {
	const { richNotes, notes } = settings;
	if (richNotes && isValidNotes(richNotes) && notesPlainText(richNotes) === notes) {
		return richNotes;
	}
	return plainTextToNotes(notes);
}

export function notesSettings(doc: JSONContent): StoredNotes {
	return { notes: notesPlainText(doc), richNotes: doc };
}

export function plainTextToNotes(text: string): JSONContent {
	if (text === '') return { type: 'doc', content: [{ type: 'paragraph' }] };
	const paragraphs = text
		.split('\n')
		.map((line) =>
			line === ''
				? { type: 'paragraph' }
				: { type: 'paragraph', content: [{ type: 'text', text: line }] },
		);
	return { type: 'doc', content: paragraphs };
}

function isValidNotes(doc: JSONContent): boolean {
	try {
		Node.fromJSON(notesSchema, doc).check();
		return true;
	} catch {
		return false;
	}
}
