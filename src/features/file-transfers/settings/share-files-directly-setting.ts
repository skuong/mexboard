import type { StoredSetting } from '@/features/preferences/lib/stored-setting';

/** Matches `files.shareDirectly` in the Rust settings registry. */
export const shareFilesDirectlySetting: StoredSetting<boolean> = {
	// Named when it only covered receiving. Kept, so a saved choice still counts.
	fileKey: 'receiveFilesDirectly',
	defaultValue: true,
	parse: (saved) => (typeof saved === 'boolean' ? saved : undefined),
};
