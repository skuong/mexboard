import { useQuery, useQueryClient } from '@tanstack/react-query';
import { type ConnectionStatus, commands } from '@/bindings';
import { useWindowEvent } from '@/hooks/use-window-event';

const CONNECTION_CHANGED_EVENT = 'sync::connection-changed';
const CONNECTION_STATUS_QUERY_KEY = ['sync-connection-status'];

export function useSyncConnectionStatus(): ConnectionStatus {
	const queryClient = useQueryClient();

	const { data: status = 'off' } = useQuery({
		queryKey: CONNECTION_STATUS_QUERY_KEY,
		queryFn: () => commands.syncConnectionStatus(),
		networkMode: 'always',
	});

	useWindowEvent(CONNECTION_CHANGED_EVENT, () => {
		void queryClient.invalidateQueries({ queryKey: CONNECTION_STATUS_QUERY_KEY });
	});

	return status;
}
