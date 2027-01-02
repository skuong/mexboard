import { allowMxbSetting } from '@/features/command-line/settings/allow-mxb-setting';
import { useStoredSetting } from '@/features/preferences/hooks/use-stored-setting';

export function useMxbAccess() {
	const { value: isMxbAllowed = allowMxbSetting.defaultValue, setValue: allowMxb } =
		useStoredSetting(allowMxbSetting);
	return { isMxbAllowed, allowMxb };
}
