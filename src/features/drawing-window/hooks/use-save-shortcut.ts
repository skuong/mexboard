import { useHotkey } from '@tanstack/react-hotkeys';

export function useSaveShortcut(save: () => void) {
	useHotkey('Mod+S', save, { capture: true, ignoreInputs: false });
}
