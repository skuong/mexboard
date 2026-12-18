import { create } from 'zustand';
import { commands } from '@/bindings';

type ClipboardMonitoringState = {
	/** On when the app starts, as on the Rust side, which doesn't keep it after a restart. */
	isMonitoring: boolean;
	setMonitoring: (isMonitoring: boolean) => void;
	toggleMonitoring: () => void;
};

export const useClipboardMonitoringStore = create<ClipboardMonitoringState>()((set, get) => ({
	isMonitoring: true,

	setMonitoring: (isMonitoring) => {
		set({ isMonitoring });
		void commands.setMonitoring(isMonitoring).catch(() => undefined);
	},

	toggleMonitoring: () => get().setMonitoring(!get().isMonitoring),
}));
