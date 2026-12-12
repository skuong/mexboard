import { focusManager } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => focusManager.subscribe(onChange);
const isFocused = () => focusManager.isFocused();

/**
 * Whether the Mexboard window is focused. The main window hides as soon as
 * it loses focus, so `false` also means it's hidden.
 *
 * Reuses React Query's focus tracking, which main.tsx wires to the Tauri
 * window's focus events.
 */
export function useIsWindowFocused() {
	return useSyncExternalStore(subscribe, isFocused);
}
