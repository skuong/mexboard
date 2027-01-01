import { useRef } from 'react';
import type { IconProviderId } from '@/features/icons/icon-provider';
import { useSelectedIconStore } from '@/features/icons/stores/selected-icon-store';

export function useSheetIconName(provider: IconProviderId) {
	const openIconName = useSelectedIconStore((state) =>
		state.selectedIcon?.provider === provider ? state.selectedIcon.iconName : null,
	);
	const lastIconNameRef = useRef<string | null>(null);
	if (openIconName) lastIconNameRef.current = openIconName;

	return { isOpen: openIconName !== null, iconName: openIconName ?? lastIconNameRef.current };
}
