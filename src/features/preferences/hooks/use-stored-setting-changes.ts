import { useQueryClient } from '@tanstack/react-query';
import {
	STORED_SETTING_CHANGED_EVENT,
	storedSettingQueryKey,
} from '@/features/preferences/lib/stored-setting';
import { useWindowEvent } from '@/hooks/use-window-event';

/** Reads a stored setting again when any window, or `mxb`, changed it. Runs once per window. */
export function useStoredSettingChanges() {
	const queryClient = useQueryClient();

	useWindowEvent<string>(STORED_SETTING_CHANGED_EVENT, (fileKey) => {
		void queryClient.invalidateQueries({ queryKey: storedSettingQueryKey(fileKey) });
	});
}
