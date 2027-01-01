import type { StoredSetting } from '@/features/preferences/lib/stored-setting';

export const copyReceivedClipsSetting: StoredSetting<boolean> = {
	fileKey: 'copyReceivedClips',
	defaultValue: true,
	parse: (saved) => (typeof saved === 'boolean' ? saved : undefined),
};
