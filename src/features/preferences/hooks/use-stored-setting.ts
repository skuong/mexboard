import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
	readStoredSetting,
	type StoredSetting,
	storedSettingQueryKey,
	writeStoredSetting,
} from '@/features/preferences/lib/stored-setting';

export function useStoredSetting<Value>(setting: StoredSetting<Value>) {
	const queryClient = useQueryClient();
	const queryKey = storedSettingQueryKey(setting.fileKey);

	const { data: value } = useQuery({
		queryKey,
		queryFn: () => readStoredSetting(setting),
		staleTime: Number.POSITIVE_INFINITY,
	});

	const { mutate } = useMutation({
		mutationFn: (newValue: Value) => writeStoredSetting(setting, newValue),
		onMutate: (newValue) => queryClient.setQueryData(queryKey, newValue),
		onError: () => queryClient.invalidateQueries({ queryKey }),
	});

	const setValue = (newValue: Value) => mutate(newValue);

	return { value, setValue };
}
