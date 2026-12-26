import type { JSONContent } from '@tiptap/core';
import { EditorContent, useEditor } from '@tiptap/react';
import { useEffect } from 'react';
import { NOTES_EXTENSIONS } from '../lib/notes-extensions';
import './notes-content.css';

/** Uses the same editor as the Presentation panel, so notes look the same where they're written and shown. */
export function NotesViewer({ content }: { content: JSONContent }) {
	const editor = useEditor({
		extensions: NOTES_EXTENSIONS,
		content,
		editable: false,
		immediatelyRender: true,
		editorProps: { attributes: { class: 'notes-content' } },
	});

	// Notes edited in the drawing while presenting show here straight away.
	useEffect(() => {
		if (!editor.isDestroyed) editor.commands.setContent(content, { emitUpdate: false });
	}, [editor, content]);

	return <EditorContent editor={editor} />;
}
