import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { load } from '@tauri-apps/plugin-store';

/** Set once the user finishes or skips the first-run setup, so it shows only once. */
const FINISHED_KEY = 'firstRunFinished';
const QUERY_KEY = ['first-run-finished'];

function loadSettingsStore() {
	return load(import.meta.env.VITE_SETTINGS_FILE_NAME);
}

async function isFinished(): Promise<boolean> {
	const store = await loadSettingsStore();
	return (await store.get<boolean>(FINISHED_KEY)) === true;
}

async function markFinished() {
	const store = await loadSettingsStore();
	await store.set(FINISHED_KEY, true);
	await store.save();
}

/** Whether to show the first-run setup, and how to end it. */
export function useFirstRun() {
	const queryClient = useQueryClient();
	const { data: finished } = useQuery({ queryKey: QUERY_KEY, queryFn: isFinished });
	const { mutate: finish } = useMutation({
		mutationFn: markFinished,
		onSuccess: () => queryClient.setQueryData(QUERY_KEY, true),
	});

	return { isShowing: finished === false, finish: () => finish() };
}
