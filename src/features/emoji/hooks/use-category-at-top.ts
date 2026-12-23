import { type RefObject, useEffect, useState } from 'react';
import {
	categoryPositionAtTop,
	pickerViewportOf,
} from '@/features/emoji/lib/emoji-picker-viewport';

/** Follows which group shows at the top of the picker that holds `elementRef`. */
export function useCategoryAtTop(elementRef: RefObject<HTMLElement | null>): number {
	const [position, setPosition] = useState(0);

	useEffect(() => {
		const viewport = pickerViewportOf(elementRef.current);
		if (!viewport) return;
		const follow = () => setPosition(categoryPositionAtTop(viewport));
		viewport.addEventListener('scroll', follow, { passive: true });
		return () => viewport.removeEventListener('scroll', follow);
	}, [elementRef]);

	return position;
}
