import { useRef } from 'react';
import type { IconProviderId } from '@/features/icons/icon-provider';
import { useSelectedIconStore } from '@/features/icons/stores/selected-icon-store';

/**
 * The icon this provider's sheet shows. While the sheet slides away after
 * closing it keeps the last icon, so the content doesn't vanish mid-animation.
 */
export function useSheetIconName(provider: IconProviderId) {
	const openIconName = useSelectedIconStore((state) =>
		state.selectedIcon?.provider === provider ? state.selectedIcon.iconName : null,
	);
	const lastIconNameRef = useRef<string | null>(null);
	if (openIconName) lastIconNameRef.current = openIconName;

	return { isOpen: openIconName !== null, iconName: openIconName ?? lastIconNameRef.current };
}
