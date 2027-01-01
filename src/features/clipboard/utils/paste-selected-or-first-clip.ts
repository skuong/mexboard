import { commands } from '@/bindings';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';

export function pasteSelectedOrFirstClip(): void {
	const id = useSelectedClipboardItemStore.getState().getSelectedOrFirstId();
	if (id !== null) void commands.pasteClipboardToOtherApp(id);
}
