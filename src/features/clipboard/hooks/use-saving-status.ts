import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { listen } from '@tauri-apps/api/event';
import { useEffect } from 'react';
import { commands, type SavingChange, type SavingStatus } from '@/bindings';

/** Sent by the Rust side whenever saving pauses or resumes, from anywhere. */
const SAVING_STATUS_CHANGED_EVENT = 'clipboard::saving-status-changed';
const SAVING_STATUS_QUERY_KEY = ['saving-status'];

/** Whether new copies are saved right now, and a way to pause or resume. */
export function useSavingStatus() {
	const queryClient = useQueryClient();

	const { data: status } = useQuery({
		queryKey: SAVING_STATUS_QUERY_KEY,
		queryFn: () => commands.getSavingStatus(),
	});

	useEffect(() => {
		const stopListening = listen<SavingStatus>(SAVING_STATUS_CHANGED_EVENT, ({ payload }) => {
			queryClient.setQueryData(SAVING_STATUS_QUERY_KEY, payload);
		});
		return () => {
			void stopListening.then((unlisten) => unlisten());
		};
	}, [queryClient]);

	// The Rust side answers with the event above, which updates `status`.
	const { mutate: changeSaving } = useMutation({
		mutationFn: (change: SavingChange) => commands.changeSaving(change),
	});

	return { status, changeSaving };
}
