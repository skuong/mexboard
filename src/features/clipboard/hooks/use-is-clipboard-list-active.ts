import { useRouterState } from '@tanstack/react-router';
import { type RefObject, useCallback } from 'react';
import { isKeyboardTakenElsewhere } from '@/features/clipboard/utils/clipboard-list-key-target';

export function useIsClipboardListActive(listRef: RefObject<HTMLElement | null>): () => boolean {
	const isOnTabs = useRouterState({ select: (state) => state.location.pathname === '/' });

	return useCallback(() => {
		const isListShowing = listRef.current?.offsetParent != null;
		return isOnTabs && isListShowing && !isKeyboardTakenElsewhere();
	}, [listRef, isOnTabs]);
}
