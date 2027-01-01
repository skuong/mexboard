import type { StoredSetting } from '@/features/preferences/lib/stored-setting';

export const LONGEST_SLIDE_RULES = 4000;

export const slideRulesSetting: StoredSetting<string> = {
	fileKey: 'slideRules',
	defaultValue: '',
	parse: (saved) => (typeof saved === 'string' ? saved : undefined),
};
