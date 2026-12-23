import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { load } from '@tauri-apps/plugin-store';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';

const SETTING_NAME = 'linkPreviewAlwaysLoadSites';

async function loadSites(): Promise<string[]> {
	const store = await load(import.meta.env.VITE_SETTINGS_FILE_NAME);
	return (await store.get<string[]>(SETTING_NAME)) ?? [];
}

async function saveSites(sites: string[]) {
	const store = await load(import.meta.env.VITE_SETTINGS_FILE_NAME);
	await store.set(SETTING_NAME, sites);
	await store.save();
}

/** Sites whose link previews the user chose to load without pressing Load preview. */
export function useAlwaysLoadPreviewSites() {
	const queryClient = useQueryClient();
	const { data: sites = [] } = useQuery({
		queryKey: [QUERY_KEY.ALWAYS_LOAD_PREVIEW_SITES],
		queryFn: loadSites,
	});
	const { mutate } = useMutation({
		mutationFn: saveSites,
		onSettled: () =>
			queryClient.invalidateQueries({ queryKey: [QUERY_KEY.ALWAYS_LOAD_PREVIEW_SITES] }),
	});

	const setAlwaysLoads = (site: string, alwaysLoads: boolean) =>
		mutate(alwaysLoads ? [...new Set([...sites, site])] : sites.filter((saved) => saved !== site));

	return { sites, setAlwaysLoads };
}
