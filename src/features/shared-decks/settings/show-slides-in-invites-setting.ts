import type { StoredSetting } from '@/features/preferences/lib/stored-setting';

export const showSlidesInInvitesSetting: StoredSetting<boolean> = {
	fileKey: 'showSlidesInInvites',
	defaultValue: true,
	parse: (saved) => (typeof saved === 'boolean' ? saved : undefined),
};
