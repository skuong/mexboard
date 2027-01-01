import { useEffect } from 'react';
import type { DrawingDocument } from './use-drawing-document';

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
