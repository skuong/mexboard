import { useEffect } from 'react';
import { holdPreview, stepPreview, stopPreview } from './preview-control';

const FORWARD_KEYS = new Set(['ArrowRight', 'ArrowDown', ' ', 'PageDown', 'Enter']);
const BACK_KEYS = new Set(['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace']);

/** The presenting keys step the preview, and Esc stops it. Excalidraw doesn't see them meanwhile. */
export function usePreviewKeys(active: boolean) {
	useEffect(() => {
		if (!active) return;
		const handleKeyDown = (event: KeyboardEvent) => {
			const forward = FORWARD_KEYS.has(event.key);
			if (event.key !== 'Escape' && !forward && !BACK_KEYS.has(event.key)) return;
			event.preventDefault();
			event.stopPropagation();
			if (event.key === 'Escape') return stopPreview();
			holdPreview();
			stepPreview(forward ? 1 : -1);
		};
		window.addEventListener('keydown', handleKeyDown, { capture: true });
		return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
	}, [active]);
}
