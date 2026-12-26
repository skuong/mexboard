import type { ClipSeparator } from '@/bindings';
import { clipSeparatorSetting } from '@/features/clip-picking/lib/clip-separator';
import { useStoredSetting } from '@/features/preferences/hooks/use-stored-setting';

/** The separator the user last chose, kept between launches. */
export function useClipSeparator() {
	const { value, setValue } = useStoredSetting<ClipSeparator>(clipSeparatorSetting);
	return { separator: value ?? clipSeparatorSetting.defaultValue, setSeparator: setValue };
}
