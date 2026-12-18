import type { Clipboard } from '@/bindings';

/** The `mime` of a history item that holds files copied in a file manager. Matches copied_files.rs. */
export const COPIED_FILES_MIME = 'text/uri-list';

export function isCopiedFiles(item: Clipboard): boolean {
	return item.mime === COPIED_FILES_MIME && item.content !== null;
}

/** The copied files' paths, kept one per line. */
export function copiedFilePaths(item: Clipboard): string[] {
	return (item.content ?? '').split('\n').filter((path) => path !== '');
}

/** The last part of a path, on any platform. */
export function fileNameOf(path: string): string {
	return path.split(/[\\/]/).filter(Boolean).pop() ?? path;
}
