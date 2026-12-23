import type { StoredSetting } from '@/features/preferences/lib/stored-setting';

/** Matches `clipboard.skipPasswords` in the Rust settings registry, which reads it on every copy. */
export const skipMarkedPasswordsSetting: StoredSetting<boolean> = {
	fileKey: 'skipMarkedPasswords',
	defaultValue: true,
	parse: (saved) => (typeof saved === 'boolean' ? saved : undefined),
};
