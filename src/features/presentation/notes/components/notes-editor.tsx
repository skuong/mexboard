import type { JSONContent } from '@tiptap/core';
import { Placeholder } from '@tiptap/extensions';
import { EditorContent, useEditor } from '@tiptap/react';
import { type Ref, useImperativeHandle, useRef } from 'react';
import { useKeysStayInEditor } from '../hooks/use-keys-stay-in-editor';
import { NOTES_EXTENSIONS } from '../lib/notes-extensions';
import { NotesSpeakingTime } from './notes-speaking-time';
import { NotesToolbar } from './notes-toolbar';
import './notes-content.css';

export type NotesEditorHandle = { focusEnd: () => void };

type NotesEditorProps = {
	ref?: Ref<NotesEditorHandle>;
	/** The notes when the editor opens; later changes to it are not picked up. */
	initialContent: JSONContent;
	placeholder: string;
	label: string;
	onChange: (doc: JSONContent) => void;
};

export function NotesEditor({
	ref,
	initialContent,
	placeholder,
	label,
	onChange,
}: NotesEditorProps) {
	const areaRef = useRef<HTMLDivElement>(null);
	useKeysStayInEditor(areaRef);
	const editor = useEditor({
		extensions: [...NOTES_EXTENSIONS, Placeholder.configure({ placeholder })],
		content: initialContent,
		immediatelyRender: true,
		editorProps: {
			attributes: {
				class: 'notes-content min-h-40 px-4 pt-3.5 pb-2 text-sm',
				'aria-label': label,
				'aria-multiline': 'true',
				role: 'textbox',
			},
		},
		onUpdate: ({ editor: current }) => onChange(current.getJSON()),
	});
	useImperativeHandle(ref, () => ({ focusEnd: () => editor.commands.focus('end') }), [editor]);

	return (
		<div className="flex min-h-0 flex-col gap-2">
			<div className="flex min-h-0 flex-col rounded-3xl border border-input bg-input/30 transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
				<div ref={areaRef} className="min-h-0 overflow-y-auto">
					<EditorContent editor={editor} />
				</div>
				<div className="px-2 pt-1 pb-2">
					<NotesToolbar editor={editor} />
				</div>
			</div>
			<NotesSpeakingTime editor={editor} />
		</div>
	);
}
