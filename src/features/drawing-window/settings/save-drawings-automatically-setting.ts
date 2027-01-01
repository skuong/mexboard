import type { StoredSetting } from '@/features/preferences/lib/stored-setting';

export const saveDrawingsAutomaticallySetting: StoredSetting<boolean> = {
	fileKey: 'saveDrawingsAutomatically',
	defaultValue: false,
	parse: (saved) => (typeof saved === 'boolean' ? saved : undefined),
};
