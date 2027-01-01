import type { Extensions } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';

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
