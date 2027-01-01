import type { StoredSetting } from '@/features/preferences/lib/stored-setting';

export const skipMarkedPasswordsSetting: StoredSetting<boolean> = {
	fileKey: 'skipMarkedPasswords',
	defaultValue: true,
	parse: (saved) => (typeof saved === 'boolean' ? saved : undefined),
};
