import { focusManager } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => focusManager.subscribe(onChange);
const isFocused = () => focusManager.isFocused();

export function useIsWindowFocused() {
	return useSyncExternalStore(subscribe, isFocused);
}
