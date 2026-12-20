import type { Extensions } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';

/**
 * What speaker notes can hold: text with bold, italic, underline and strike,
 * bulleted or numbered lists, and one heading size, typed as "### ". Links are
 * left out so a click in the presenter window can't open a page mid-talk.
 */
export const NOTES_EXTENSIONS: Extensions = [
	StarterKit.configure({
		heading: { levels: [3] },
		link: false,
		code: false,
		codeBlock: false,
		blockquote: false,
		horizontalRule: false,
	}),
];
