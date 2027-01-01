import { create } from 'zustand';
import { commands } from '@/bindings';

type FileManagerMenuSettingState = {
	isOn: boolean;
	problem: string | null;
	load: () => Promise<void>;
	setIsOn: (isOn: boolean) => Promise<void>;
};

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
