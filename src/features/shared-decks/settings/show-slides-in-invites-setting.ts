import type { StoredSetting } from '@/features/preferences/lib/stored-setting';

/** Whether invite emails show the title and first slide, as last chosen in the Share dialog. */
export const showSlidesInInvitesSetting: StoredSetting<boolean> = {
	fileKey: 'showSlidesInInvites',
	defaultValue: true,
	parse: (saved) => (typeof saved === 'boolean' ? saved : undefined),
};
