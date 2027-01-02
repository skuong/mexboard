import type { StoredSetting } from '@/features/preferences/lib/stored-setting';

export const allowMxbSetting: StoredSetting<boolean> = {
	fileKey: 'mxbAllowed',
	defaultValue: false,
	parse: (saved) => (typeof saved === 'boolean' ? saved : undefined),
};
