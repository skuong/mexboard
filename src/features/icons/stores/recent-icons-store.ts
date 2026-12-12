import { create } from 'zustand';
import type { IconProviderId } from '@/features/icons/icon-provider';
import { readIconSetting, saveIconSetting } from '@/features/icons/stores/settings-file';

const RECENT_ICONS_SETTING_KEY = 'iconsRecentlyUsed';
const MAX_RECENT_ICONS_PER_PROVIDER = 12;

/** Icon names (Lucide component names, theSVG slugs), most recent first. */
type RecentIconNames = Record<IconProviderId, string[]>;

type RecentIconsState = {
	recentIconNames: RecentIconNames;
	hasLoadedSavedRecentIcons: boolean;
	loadSavedRecentIcons: () => Promise<void>;
	addRecentIcon: (provider: IconProviderId, iconName: string) => void;
};

export const useRecentIconsStore = create<RecentIconsState>()((set, get) => ({
	recentIconNames: { lucide: [], thesvg: [] },
	hasLoadedSavedRecentIcons: false,

	loadSavedRecentIcons: async () => {
		// Later visits keep what is in memory, which is never older than the file.
		if (get().hasLoadedSavedRecentIcons) return;
		try {
			const saved = await readIconSetting(RECENT_ICONS_SETTING_KEY);
			const savedNames = (typeof saved === 'object' && saved !== null ? saved : {}) as Record<
				string,
				unknown
			>;
			set({
				recentIconNames: {
					lucide: toNameList(savedNames.lucide),
					thesvg: toNameList(savedNames.thesvg),
				},
			});
		} catch {
			// Start with no recent icons if the settings file can't be read.
		} finally {
			set({ hasLoadedSavedRecentIcons: true });
		}
	},

	addRecentIcon: (provider, iconName) => {
		const { recentIconNames } = get();
		const updatedNames: RecentIconNames = {
			...recentIconNames,
			[provider]: [
				iconName,
				...recentIconNames[provider].filter((name) => name !== iconName),
			].slice(0, MAX_RECENT_ICONS_PER_PROVIDER),
		};
		set({ recentIconNames: updatedNames });
		saveIconSetting(RECENT_ICONS_SETTING_KEY, updatedNames);
	},
}));

function toNameList(value: unknown): string[] {
	return Array.isArray(value)
		? value
				.filter((name): name is string => typeof name === 'string')
				.slice(0, MAX_RECENT_ICONS_PER_PROVIDER)
		: [];
}
