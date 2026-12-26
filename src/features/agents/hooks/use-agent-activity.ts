import { useQuery, useQueryClient } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { useWindowEvent } from '@/hooks/use-window-event';

const AGENT_ACTIVITY_QUERY_KEY = ['agent-activity'];
/** Sent by the app each time an agent takes a step. */
const ACTIVITY_CHANGED_EVENT = 'agents::activity-changed';

/** The steps agents took since Mexboard started, newest first. */
export function useAgentActivity() {
	const queryClient = useQueryClient();
	const query = useQuery({
		queryKey: AGENT_ACTIVITY_QUERY_KEY,
		queryFn: () => commands.getAgentActivity(),
	});

	const refresh = () => queryClient.invalidateQueries({ queryKey: AGENT_ACTIVITY_QUERY_KEY });
	useWindowEvent(ACTIVITY_CHANGED_EVENT, refresh);

	const clear = async () => {
		await commands.clearAgentActivity();
		await refresh();
	};

	return { steps: query.data ?? [], clear };
}
