import type { StoredSetting } from '@/features/preferences/lib/stored-setting';

export const shareFilesDirectlySetting: StoredSetting<boolean> = {
	fileKey: 'receiveFilesDirectly',
	defaultValue: true,
	parse: (saved) => (typeof saved === 'boolean' ? saved : undefined),
};
