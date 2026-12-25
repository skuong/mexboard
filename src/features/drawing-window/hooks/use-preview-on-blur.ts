import { useEffect } from 'react';
import type { DrawingDocument } from './use-drawing-document';

/**
 * Redraws an outdated preview once the window is no longer in use, because
 * drawing one holds up the pen. Edits nobody saved yet stay unsaved.
 */
export function usePreviewOnBlur(drawing: DrawingDocument) {
	const { isDirty, isPreviewOutdated, saveUnderCurrentName } = drawing;

	useEffect(() => {
		const redrawPreview = () => {
			if (isPreviewOutdated() && !isDirty()) void saveUnderCurrentName();
		};
		window.addEventListener('blur', redrawPreview);
		return () => window.removeEventListener('blur', redrawPreview);
	}, [isDirty, isPreviewOutdated, saveUnderCurrentName]);
}
