import { load } from '@tauri-apps/plugin-store';
import { create } from 'zustand';

/** Read by Rust too (agent_access), which refuses agents while this is off. */
const SETTING_KEY = 'agentsAllowed';

type AgentAccessState = {
	/** Off by default: agents may use Mexboard only after the user turns this on. */
	isAllowed: boolean;
	load: () => Promise<void>;
	setAllowed: (isAllowed: boolean) => void;
};

export const useAgentAccessStore = create<AgentAccessState>()((set) => ({
	isAllowed: false,

	load: async () => {
		const store = await load(import.meta.env.VITE_SETTINGS_FILE_NAME);
		set({ isAllowed: (await store.get<boolean>(SETTING_KEY)) ?? false });
	},

	setAllowed: (isAllowed) => {
		set({ isAllowed });
		void (async () => {
			const store = await load(import.meta.env.VITE_SETTINGS_FILE_NAME);
			await store.set(SETTING_KEY, isAllowed);
			await store.save();
		})().catch(() => undefined);
	},
}));
