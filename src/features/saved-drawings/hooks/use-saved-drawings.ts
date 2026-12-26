import { useQuery, useQueryClient } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { useWindowEvent } from '@/hooks/use-window-event';
import { runCommand } from '@/lib/run-command';

const SAVED_DRAWINGS_QUERY_KEY = ['drawings'];
const DRAWINGS_CHANGED_EVENT = 'drawings::changed';

/** The drawings saved on this computer, kept in step with their folder. */
export function useSavedDrawings() {
	const queryClient = useQueryClient();

	useWindowEvent(DRAWINGS_CHANGED_EVENT, () => {
		void queryClient.invalidateQueries({ queryKey: SAVED_DRAWINGS_QUERY_KEY });
	});

	return useQuery({
		queryKey: SAVED_DRAWINGS_QUERY_KEY,
		queryFn: () => runCommand(commands.listDrawings()),
	});
}
