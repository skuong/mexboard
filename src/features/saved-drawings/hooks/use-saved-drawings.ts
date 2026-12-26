import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';
import { useEffect } from 'react';
import { commands } from '@/bindings';
import { runCommand } from '@/lib/run-command';

const SAVED_DRAWINGS_QUERY_KEY = ['drawings'];
const DRAWINGS_CHANGED_EVENT = 'drawings::changed';

/** The drawings saved on this computer, kept in step with their folder. */
export function useSavedDrawings() {
	const queryClient = useQueryClient();

	useEffect(() => {
		const stopListening = getCurrentWebviewWindow().listen(DRAWINGS_CHANGED_EVENT, () => {
			void queryClient.invalidateQueries({ queryKey: SAVED_DRAWINGS_QUERY_KEY });
		});
		return () => {
			void stopListening.then((unlisten) => unlisten());
		};
	}, [queryClient]);

	return useQuery({
		queryKey: SAVED_DRAWINGS_QUERY_KEY,
		queryFn: () => runCommand(commands.listDrawings()),
	});
}
