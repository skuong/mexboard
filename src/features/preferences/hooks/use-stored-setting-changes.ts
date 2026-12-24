import { useQueryClient } from '@tanstack/react-query';
import { listen } from '@tauri-apps/api/event';
import { useEffect } from 'react';
import {
	STORED_SETTING_CHANGED_EVENT,
	storedSettingQueryKey,
} from '@/features/preferences/lib/stored-setting';

/** Reads a stored setting again when any window, or `mxb`, changed it. Runs once per window. */
export function useStoredSettingChanges() {
	const queryClient = useQueryClient();

	useEffect(() => {
		const stopListening = listen<string>(STORED_SETTING_CHANGED_EVENT, ({ payload: fileKey }) => {
			void queryClient.invalidateQueries({ queryKey: storedSettingQueryKey(fileKey) });
		});
		return () => {
			void stopListening.then((unlisten) => unlisten());
		};
	}, [queryClient]);
}
