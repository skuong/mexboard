import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import { useWindowEvent } from '@/hooks/use-window-event';

const HISTORY_CHANGED_BY_COPY_OR_MXB = 'clipboard::history-changed';
const CLIP_RECEIVED_FROM_ANOTHER_DEVICE = 'ws::new-clipboard';

export function useRefreshHistoryOnChange() {
	const queryClient = useQueryClient();
	const refreshHistory = () => queryClient.invalidateQueries({ queryKey: [QUERY_KEY.CLIPBOARDS] });

	useWindowEvent(HISTORY_CHANGED_BY_COPY_OR_MXB, refreshHistory);
	useWindowEvent(CLIP_RECEIVED_FROM_ANOTHER_DEVICE, refreshHistory);
}
