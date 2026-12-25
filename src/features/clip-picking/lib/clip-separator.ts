import type { StoredSetting } from '@/features/preferences/lib/stored-setting';

/** What goes between text clips that are pasted together. */
export const CLIP_SEPARATORS = {
	newLine: { label: 'New line', text: '\n' },
	blankLine: { label: 'Blank line', text: '\n\n' },
	space: { label: 'Space', text: ' ' },
	comma: { label: 'Comma', text: ', ' },
} as const;

export type ClipSeparator = keyof typeof CLIP_SEPARATORS;

export const CLIP_SEPARATOR_NAMES = Object.keys(CLIP_SEPARATORS) as ClipSeparator[];

export const clipSeparatorSetting: StoredSetting<ClipSeparator> = {
	fileKey: 'clipSeparator',
	defaultValue: 'newLine',
	parse: (saved) => CLIP_SEPARATOR_NAMES.find((name) => name === saved),
};
