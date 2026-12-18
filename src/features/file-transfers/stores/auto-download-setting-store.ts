import { load } from '@tauri-apps/plugin-store';
import { create } from 'zustand';

/** Read by Rust too (auto_download_setting.rs), which downloads offered files. */
const SETTING_KEY = 'fileTransfersAutoDownloadSmall';

type AutoDownloadSettingState = {
	/** On by default: files under 25 MB from the user's devices download on their own. */
	downloadsSmallFiles: boolean;
	load: () => Promise<void>;
	setDownloadsSmallFiles: (value: boolean) => void;
};

export const useAutoDownloadSettingStore = create<AutoDownloadSettingState>()((set) => ({
	downloadsSmallFiles: true,

	load: async () => {
		const store = await load(import.meta.env.VITE_SETTINGS_FILE_NAME);
		set({ downloadsSmallFiles: (await store.get<boolean>(SETTING_KEY)) ?? true });
	},

	setDownloadsSmallFiles: (value) => {
		set({ downloadsSmallFiles: value });
		void (async () => {
			const store = await load(import.meta.env.VITE_SETTINGS_FILE_NAME);
			await store.set(SETTING_KEY, value);
			await store.save();
		})().catch(() => undefined);
	},
}));
