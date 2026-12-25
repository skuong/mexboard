import { useHotkey } from '@tanstack/react-hotkeys';

/**
 * Ctrl+S (or Cmd+S) saves the drawing, also while typing. It's taken before
 * Excalidraw sees it, whose own Ctrl+S would save outside Mexboard.
 */
export function useSaveShortcut(save: () => void) {
	useHotkey('Mod+S', save, { capture: true, ignoreInputs: false });
}
