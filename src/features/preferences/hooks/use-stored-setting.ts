import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
	readStoredSetting,
	type StoredSetting,
	storedSettingQueryKey,
	writeStoredSetting,
} from '@/features/preferences/lib/stored-setting';

/**
 * Reads a setting from the settings file and saves changes to it. `value` is
 * undefined until the first read finishes. Other windows pick up a change
 * through `useStoredSettingChanges`.
 */
export function useStoredSetting<Value>(setting: StoredSetting<Value>) {
	const queryClient = useQueryClient();
	const queryKey = storedSettingQueryKey(setting.fileKey);

	const { data: value } = useQuery({
		queryKey,
		queryFn: () => readStoredSetting(setting),
		// Changes arrive as events, so there's nothing to refetch on focus.
		staleTime: Number.POSITIVE_INFINITY,
	});

	const { mutate } = useMutation({
		mutationFn: (newValue: Value) => writeStoredSetting(setting, newValue),
		onMutate: (newValue) => queryClient.setQueryData(queryKey, newValue),
		onError: () => queryClient.invalidateQueries({ queryKey }),
	});

	// Takes only the value, so it can be passed straight to a control's change handler.
	const setValue = (newValue: Value) => mutate(newValue);

	return { value, setValue };
}
