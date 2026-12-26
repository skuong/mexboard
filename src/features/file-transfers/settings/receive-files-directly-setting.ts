import type { StoredSetting } from '@/features/preferences/lib/stored-setting';

/** Matches `files.receiveDirectly` in the Rust settings registry. */
export const receiveFilesDirectlySetting: StoredSetting<boolean> = {
	fileKey: 'receiveFilesDirectly',
	defaultValue: true,
	parse: (saved) => (typeof saved === 'boolean' ? saved : undefined),
};
