import type { JSONContent } from '@tiptap/core';
import { EditorContent, useEditor } from '@tiptap/react';
import { useEffect } from 'react';
import { NOTES_EXTENSIONS } from '../lib/notes-extensions';
import './notes-content.css';

export function NotesViewer({ content }: { content: JSONContent }) {
	const editor = useEditor({
		extensions: NOTES_EXTENSIONS,
		content,
		editable: false,
		immediatelyRender: true,
		editorProps: { attributes: { class: 'notes-content' } },
	});

	useEffect(() => {
		if (!editor.isDestroyed) editor.commands.setContent(content, { emitUpdate: false });
	}, [editor, content]);

	return <EditorContent editor={editor} />;
}
