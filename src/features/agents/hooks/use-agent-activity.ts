import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';
import { useEffect } from 'react';
import { commands } from '@/bindings';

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

	useEffect(() => {
		const stopListening = getCurrentWebviewWindow().listen(ACTIVITY_CHANGED_EVENT, () => {
			void queryClient.invalidateQueries({ queryKey: AGENT_ACTIVITY_QUERY_KEY });
		});
		return () => {
			void stopListening.then((unlisten) => unlisten());
		};
	}, [queryClient]);

	const clear = async () => {
		await commands.clearAgentActivity();
		await queryClient.invalidateQueries({ queryKey: AGENT_ACTIVITY_QUERY_KEY });
	};

	return { steps: query.data ?? [], clear };
}
