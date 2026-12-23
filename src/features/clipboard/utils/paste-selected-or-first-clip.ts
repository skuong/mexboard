import { commands } from '@/bindings';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';

/** Pastes the selected clip into the app the user came from, or the top clip when none is selected. */
export function pasteSelectedOrFirstClip(): void {
	const id = useSelectedClipboardItemStore.getState().getSelectedOrFirstId();
	if (id !== null) void commands.pasteClipboardToOtherApp(id);
}
