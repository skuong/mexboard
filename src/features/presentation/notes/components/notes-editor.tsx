import type { JSONContent } from '@tiptap/core';
import { Placeholder } from '@tiptap/extensions';
import { EditorContent, useEditor } from '@tiptap/react';
import { useRef } from 'react';
import { useKeysStayInEditor } from '../hooks/use-keys-stay-in-editor';
import { NOTES_EXTENSIONS } from '../lib/notes-extensions';
import { NotesSpeakingTime } from './notes-speaking-time';
import { NotesToolbar } from './notes-toolbar';
import './notes-content.css';

type NotesEditorProps = {
	/** The notes when the editor opens; later changes to it are not picked up. */
	initialContent: JSONContent;
	placeholder: string;
	/** Labels the editable area, such as "Notes for Intro". */
	label: string;
	onChange: (doc: JSONContent) => void;
};

/** A card to write speaker notes in, with the formatting buttons along its bottom. */
export function NotesEditor({ initialContent, placeholder, label, onChange }: NotesEditorProps) {
	const areaRef = useRef<HTMLDivElement>(null);
	useKeysStayInEditor(areaRef);
	const editor = useEditor({
		extensions: [...NOTES_EXTENSIONS, Placeholder.configure({ placeholder })],
		content: initialContent,
		immediatelyRender: true,
		editorProps: {
			attributes: {
				class: 'notes-content min-h-56 px-4 pt-3.5 pb-2 text-sm',
				'aria-label': label,
				'aria-multiline': 'true',
				role: 'textbox',
			},
		},
		onUpdate: ({ editor: current }) => onChange(current.getJSON()),
	});

	return (
		<div className="flex flex-col gap-2">
			<div className="flex flex-col rounded-3xl border border-input bg-input/30 transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
				<div ref={areaRef}>
					<EditorContent editor={editor} />
				</div>
				<div className="px-2 pb-2">
					<NotesToolbar editor={editor} />
				</div>
			</div>
			<NotesSpeakingTime editor={editor} />
		</div>
	);
}
