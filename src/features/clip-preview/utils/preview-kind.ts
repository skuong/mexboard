import type { Clipboard } from '@/bindings';
import { looksLikeColor } from '@/features/clip-preview/utils/looks-like-color';
import { isCopiedFiles } from '@/features/file-transfers/lib/copied-files';

export type ContentKind = 'files' | 'image' | 'color' | 'link' | 'text';

/** One web address and nothing else, as copied from a browser's address bar. */
export function isLinkText(text: string): boolean {
	return /^https?:\/\/\S+$/i.test(text.trim());
}

/** Which preview fits what the clip holds. */
export function contentKindOf(item: Clipboard): ContentKind {
	if (isCopiedFiles(item)) return 'files';
	if (item.content === null) return 'image';
	if (item.is_color || looksLikeColor(item.content)) return 'color';
	if (isLinkText(item.content)) return 'link';
	return 'text';
}
