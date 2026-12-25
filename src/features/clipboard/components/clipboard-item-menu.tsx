import { useQueryClient } from '@tanstack/react-query';
import { commands } from '@/bindings';
import {
	ContextMenuContent,
	ContextMenuGroup,
	ContextMenuItem,
} from '@/components/ui/context-menu';
import { togglePick } from '@/features/clip-picking/lib/pick-clips';
import { usePickedClipsStore } from '@/features/clip-picking/stores/picked-clips-store';
import { usePreviewPaneStore } from '@/features/clip-preview/stores/preview-pane-store';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';
import { useToggleClipPin } from '@/features/clipboard/hooks/use-toggle-clip-pin';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import { CopiedFilesMenuItems } from '@/features/file-transfers/components/copied-files-menu-items';

/** What a right click on a clip offers. */
export function ClipboardItemMenu() {
	const item = useClipboardItem();
	const queryClient = useQueryClient();
	const toggleClipPin = useToggleClipPin();
	const isPicked = usePickedClipsStore((state) => state.pickedIds.includes(item.id));

	const refreshHistory = () =>
		void queryClient.invalidateQueries({ queryKey: [QUERY_KEY.CLIPBOARDS] });

	const showPreview = () => {
		useSelectedClipboardItemStore.getState().select(item.id);
		void usePreviewPaneStore.getState().open();
	};

	const copyClip = async () => {
		const { status } = await commands.writeClipboardItemToSystemClipboard(item.id);
		if (status === 'ok') refreshHistory();
	};

	const deleteClip = async () => {
		const { status } = await commands.deleteClipboardItem(item.id);
		if (status === 'error') return;
		usePickedClipsStore.getState().removePick(item.id);
		refreshHistory();
	};

	return (
		<ContextMenuContent>
			<ContextMenuGroup>
				<ContextMenuItem className="cursor-pointer" onClick={showPreview}>
					Preview
				</ContextMenuItem>
				<ContextMenuItem className="cursor-pointer" onClick={() => togglePick(item.id)}>
					{isPicked ? 'Unselect' : 'Select'}
				</ContextMenuItem>
				<ContextMenuItem className="cursor-pointer" onClick={() => void toggleClipPin(item.id)}>
					{item.is_favorite ? 'Unpin' : 'Pin'}
				</ContextMenuItem>
				<ContextMenuItem className="cursor-pointer" onClick={() => void copyClip()}>
					Copy
				</ContextMenuItem>
				<ContextMenuItem className="cursor-pointer" onClick={() => void deleteClip()}>
					Delete
				</ContextMenuItem>
			</ContextMenuGroup>
			<CopiedFilesMenuItems />
		</ContextMenuContent>
	);
}
