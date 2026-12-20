import type { Editor } from '@tiptap/core';
import {
	Bold,
	Italic,
	List,
	ListOrdered,
	type LucideIcon,
	Strikethrough,
	Underline,
} from 'lucide-react';

export type FormatButtonSpec = {
	label: string;
	icon: LucideIcon;
	isActive: (editor: Editor) => boolean;
	toggle: (editor: Editor) => void;
};

const mark = (name: string, label: string, icon: LucideIcon): FormatButtonSpec => ({
	label,
	icon,
	isActive: (editor) => editor.isActive(name),
	toggle: (editor) => editor.chain().focus().toggleMark(name).run(),
});

/** Buttons that style the selected words. */
export const MARK_BUTTONS: readonly FormatButtonSpec[] = [
	mark('bold', 'Bold (Ctrl+B)', Bold),
	mark('italic', 'Italic (Ctrl+I)', Italic),
	mark('underline', 'Underline (Ctrl+U)', Underline),
	mark('strike', 'Strikethrough (Ctrl+Shift+S)', Strikethrough),
];

/** Buttons that turn the current lines into a list. */
export const LIST_BUTTONS: readonly FormatButtonSpec[] = [
	{
		label: 'Bulleted list (Ctrl+Shift+8)',
		icon: List,
		isActive: (editor) => editor.isActive('bulletList'),
		toggle: (editor) => editor.chain().focus().toggleBulletList().run(),
	},
	{
		label: 'Numbered list (Ctrl+Shift+7)',
		icon: ListOrdered,
		isActive: (editor) => editor.isActive('orderedList'),
		toggle: (editor) => editor.chain().focus().toggleOrderedList().run(),
	},
];
