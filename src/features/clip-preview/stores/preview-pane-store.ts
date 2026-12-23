import { create } from 'zustand';
import { commands, type PreviewLayout } from '@/bindings';

type PreviewPaneState = {
	isOpen: boolean;
	/** Beside the list in a widened window, or over the list on a narrow screen. */
	layout: PreviewLayout;
	open: () => Promise<void>;
	close: () => Promise<void>;
	toggle: () => Promise<void>;
};

export const usePreviewPaneStore = create<PreviewPaneState>()((set, get) => ({
	isOpen: false,
	layout: 'beside',
	open: async () => {
		if (get().isOpen) return;
		const result = await commands.openPreviewSpace();
		// Without room to widen, the pane still opens, over the list.
		const layout = result.status === 'ok' ? result.data : 'over';
		set({ isOpen: true, layout });
	},
	close: async () => {
		if (!get().isOpen) return;
		const wasBeside = get().layout === 'beside';
		set({ isOpen: false });
		if (wasBeside) await commands.closePreviewSpace();
	},
	toggle: () => (get().isOpen ? get().close() : get().open()),
}));
