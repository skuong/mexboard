import { useEffect } from 'react';

/**
 * Ctrl+S (or Cmd+S) saves the drawing.
 * It listens before Excalidraw does, whose own Ctrl+S would save outside Mexboard.
 */
export function useSaveShortcut(save: () => void) {
	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.key.toLowerCase() !== 's')
				return;
			event.preventDefault();
			event.stopPropagation();
			save();
		};
		window.addEventListener('keydown', handleKeyDown, { capture: true });
		return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
	}, [save]);
}
