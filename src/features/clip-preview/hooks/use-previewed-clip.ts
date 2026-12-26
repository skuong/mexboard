import { useQuery } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import { runCommand } from '@/lib/run-command';

/** The selected clip with its whole text, loaded when the pane shows it. */
export function usePreviewedClip() {
	const selectedId = useSelectedClipboardItemStore((state) => state.selectedId);

	return useQuery({
		queryKey: [QUERY_KEY.CLIPBOARD_ITEM, selectedId],
		enabled: selectedId !== null,
		queryFn: () => runCommand(commands.getClipboardItem(selectedId ?? 0)),
	});
}
