import { create } from 'zustand';
import type { IconProviderId } from '@/features/icons/icon-provider';

/** The icon whose sheet is open: a Lucide component name or a theSVG slug. */
export type SelectedIcon = { provider: IconProviderId; iconName: string };

type SelectedIconState = {
	selectedIcon: SelectedIcon | null;
	/** The names each provider's grid shows right now, in order, so the sheet can step through them. */
	shownIconNames: Record<IconProviderId, readonly string[]>;
	openIcon: (provider: IconProviderId, iconName: string) => void;
	closeIcon: () => void;
	setShownIconNames: (provider: IconProviderId, iconNames: readonly string[]) => void;
	/** Opens the icon before (-1) or after (1) the open one in its grid. */
	openNeighborIcon: (step: -1 | 1) => void;
};

export const useSelectedIconStore = create<SelectedIconState>()((set, get) => ({
	selectedIcon: null,
	shownIconNames: { lucide: [], thesvg: [] },

	openIcon: (provider, iconName) => set({ selectedIcon: { provider, iconName } }),
	closeIcon: () => set({ selectedIcon: null }),
	setShownIconNames: (provider, iconNames) =>
		set((state) => ({ shownIconNames: { ...state.shownIconNames, [provider]: iconNames } })),

	openNeighborIcon: (step) => {
		const { selectedIcon, shownIconNames } = get();
		if (!selectedIcon) return;
		const iconNames = shownIconNames[selectedIcon.provider];
		const index = iconNames.indexOf(selectedIcon.iconName);
		const neighborName = index === -1 ? undefined : iconNames[index + step];
		if (neighborName) set({ selectedIcon: { ...selectedIcon, iconName: neighborName } });
	},
}));
