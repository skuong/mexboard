import { create } from 'zustand';
import { commands } from '@/bindings';

type FileManagerMenuSettingState = {
	/** On by default: COSMIC Files' right-click menu offers "Send to device". */
	isOn: boolean;
	/** Why the last change couldn't be made in the file manager, or null. */
	problem: string | null;
	load: () => Promise<void>;
	setIsOn: (isOn: boolean) => Promise<void>;
};

/** Kept by Rust (file_manager_menus), which adds or removes the menu entries. */
export const useFileManagerMenuSettingStore = create<FileManagerMenuSettingState>()((set) => ({
	isOn: true,
	problem: null,

	load: async () => set({ isOn: await commands.fileManagerMenuIsOn() }),

	setIsOn: async (isOn) => {
		set({ isOn, problem: null });
		const result = await commands.setFileManagerMenu(isOn);
		if (result.status === 'error') set({ problem: result.error });
	},
}));
