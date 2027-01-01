import type { Clipboard } from '@/bindings';

export const COPIED_FILES_MIME = 'text/uri-list';

export function isCopiedFiles(item: Clipboard): boolean {
	return item.mime === COPIED_FILES_MIME && item.content !== null;
}

export function copiedFilePaths(item: Clipboard): string[] {
	return (item.content ?? '').split('\n').filter((path) => path !== '');
}

export function fileNameOf(path: string): string {
	return path.split(/[\\/]/).filter(Boolean).pop() ?? path;
}
