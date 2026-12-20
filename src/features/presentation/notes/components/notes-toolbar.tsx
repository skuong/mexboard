import type { Editor } from '@tiptap/core';
import { useEditorState } from '@tiptap/react';
import { Separator } from '@/components/ui/separator';
import { type FormatButtonSpec, LIST_BUTTONS, MARK_BUTTONS } from '../lib/format-buttons';
import { NotesToolbarButton } from './notes-toolbar-button';

/** The formatting buttons along the bottom of the notes card. */
export function NotesToolbar({ editor }: { editor: Editor }) {
	const pressed = useEditorState({
		editor,
		selector: ({ editor: current }) => ({
			marks: MARK_BUTTONS.map((button) => button.isActive(current)),
			lists: LIST_BUTTONS.map((button) => button.isActive(current)),
		}),
	});

	const renderGroup = (buttons: readonly FormatButtonSpec[], states: boolean[]) =>
		buttons.map((button, index) => (
			<NotesToolbarButton
				key={button.label}
				editor={editor}
				button={button}
				pressed={states[index] ?? false}
			/>
		));

	return (
		<div role="toolbar" aria-label="Notes formatting" className="flex items-center gap-0.5">
			{renderGroup(MARK_BUTTONS, pressed.marks)}
			<Separator orientation="vertical" className="mx-1 my-2" />
			{renderGroup(LIST_BUTTONS, pressed.lists)}
		</div>
	);
}
