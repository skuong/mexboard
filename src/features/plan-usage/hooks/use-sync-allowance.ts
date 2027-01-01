import { useQuery } from '@tanstack/react-query';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import { fetchSyncAllowance } from '@/features/plan-usage/lib/fetch-sync-allowance';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';

export function useSyncAllowance() {
	const server = useSyncServer();

	return useQuery({
		queryKey: [QUERY_KEY.SYNC_ALLOWANCE, server?.sessionToken],
		enabled: server !== null,
		staleTime: 0,
		queryFn: () => (server ? fetchSyncAllowance(server) : null),
	});
}
