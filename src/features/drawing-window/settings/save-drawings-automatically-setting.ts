import type { StoredSetting } from '@/features/preferences/lib/stored-setting';

/** Matches `drawings.saveAutomatically` in the Rust settings registry. */
export const saveDrawingsAutomaticallySetting: StoredSetting<boolean> = {
	fileKey: 'saveDrawingsAutomatically',
	defaultValue: false,
	parse: (saved) => (typeof saved === 'boolean' ? saved : undefined),
};
