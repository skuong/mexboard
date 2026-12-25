import { useHotkey } from '@tanstack/react-hotkeys';
import type { RefObject } from 'react';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';

/** The Focus search shortcut (/ unless changed in Settings) moves focus into this search box. */
export function useFocusSearchShortcut(searchInputRef: RefObject<HTMLInputElement | null>) {
	const { hotkeys } = useHotkeysConfig();
	useHotkey(hotkeys.search, () => searchInputRef.current?.focus(), { ignoreInputs: true });
}
