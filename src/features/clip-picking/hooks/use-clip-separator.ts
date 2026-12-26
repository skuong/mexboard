import type { ClipSeparator } from '@/bindings';
import { clipSeparatorSetting } from '@/features/clip-picking/lib/clip-separator';
import { useStoredSetting } from '@/features/preferences/hooks/use-stored-setting';

export function useClipSeparator() {
	const { value, setValue } = useStoredSetting<ClipSeparator>(clipSeparatorSetting);
	return { separator: value ?? clipSeparatorSetting.defaultValue, setSeparator: setValue };
}
