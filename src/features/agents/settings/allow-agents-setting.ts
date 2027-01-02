import type { StoredSetting } from '@/features/preferences/lib/stored-setting';

export const allowAgentsSetting: StoredSetting<boolean> = {
	fileKey: 'agentsAllowed',
	defaultValue: false,
	parse: (saved) => (typeof saved === 'boolean' ? saved : undefined),
};
