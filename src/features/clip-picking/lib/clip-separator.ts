import type { ClipSeparator } from '@/bindings';
import type { StoredSetting } from '@/features/preferences/lib/stored-setting';

export const CLIP_SEPARATOR_LABELS: Record<ClipSeparator, string> = {
	newLine: 'New line',
	blankLine: 'Blank line',
	space: 'Space',
	comma: 'Comma',
};

export const CLIP_SEPARATORS = Object.keys(CLIP_SEPARATOR_LABELS) as ClipSeparator[];

export const clipSeparatorSetting: StoredSetting<ClipSeparator> = {
	fileKey: 'clipSeparator',
	defaultValue: 'newLine',
	parse: (saved) => CLIP_SEPARATORS.find((separator) => separator === saved),
};
