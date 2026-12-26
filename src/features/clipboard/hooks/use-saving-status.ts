import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { commands, type SavingChange, type SavingStatus } from '@/bindings';
import { useWindowEvent } from '@/hooks/use-window-event';

/** Sent by the Rust side whenever saving pauses or resumes, from anywhere. */
const SAVING_STATUS_CHANGED_EVENT = 'clipboard::saving-status-changed';
const SAVING_STATUS_QUERY_KEY = ['saving-status'];

export function useSavingStatus() {
	const queryClient = useQueryClient();

	const { data: status } = useQuery({
		queryKey: SAVING_STATUS_QUERY_KEY,
		queryFn: () => commands.getSavingStatus(),
	});

	useWindowEvent<SavingStatus>(SAVING_STATUS_CHANGED_EVENT, (changedStatus) => {
		queryClient.setQueryData(SAVING_STATUS_QUERY_KEY, changedStatus);
	});

	// The Rust side answers with the event above, which updates `status`.
	const { mutate: changeSaving } = useMutation({
		mutationFn: (change: SavingChange) => commands.changeSaving(change),
	});

	return { status, changeSaving };
}
