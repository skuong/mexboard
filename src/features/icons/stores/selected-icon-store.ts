import { create } from 'zustand';
import type { IconProviderId } from '@/features/icons/icon-provider';

export type SelectedIcon = { provider: IconProviderId; iconName: string };

type SelectedIconState = {
	selectedIcon: SelectedIcon | null;
	shownIconNames: Record<IconProviderId, readonly string[]>;
	openIcon: (provider: IconProviderId, iconName: string) => void;
	closeIcon: () => void;
	setShownIconNames: (provider: IconProviderId, iconNames: readonly string[]) => void;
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
