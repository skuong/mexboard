import { create } from 'zustand';
import { readSavedTabs, writeSavedTabs } from '@/features/tab/lib/saved-tabs';
import { ALWAYS_ON_TAB, type TabValue } from '@/features/tab/lib/tab-catalog';
import { type TabSetting, toTabSettings } from '@/features/tab/lib/to-tab-settings';

export type { TabSetting };

type TabSettingsState = {
	/** Every tab, in the order the user chose. Hidden tabs follow the shown ones. */
	tabs: TabSetting[];
	load: () => Promise<void>;
	setTabShown: (value: TabValue, isShown: boolean) => void;
	/** Moves a tab to another place in the list, as when it is dragged. */
	moveTab: (fromIndex: number, toIndex: number) => void;
};

function saveShownTabs(tabs: TabSetting[]) {
	void writeSavedTabs(tabs.filter((tab) => tab.isShown).map((tab) => tab.value));
}

/** Which tabs the tab bar shows and in what order, shared by the home screen and Settings. */
export const useTabSettingsStore = create<TabSettingsState>()((set, get) => ({
	tabs: toTabSettings([ALWAYS_ON_TAB]),

	load: async () => {
		const savedTabs = await readSavedTabs();
		set({ tabs: toTabSettings(savedTabs ?? [ALWAYS_ON_TAB]) });
	},

	setTabShown: (value, isShown) => {
		if (value === ALWAYS_ON_TAB) return;
		const tabs = get().tabs.map((tab) => (tab.value === value ? { ...tab, isShown } : tab));
		set({ tabs });
		saveShownTabs(tabs);
	},

	moveTab: (fromIndex, toIndex) => {
		const tabs = [...get().tabs];
		const [movedTab] = tabs.splice(fromIndex, 1);
		if (!movedTab) return;
		tabs.splice(toIndex, 0, movedTab);
		set({ tabs });
		saveShownTabs(tabs);
	},
}));
