import { useRouterState } from '@tanstack/react-router';
import { type RefObject, useCallback } from 'react';
import { isKeyboardTakenElsewhere } from '@/features/clipboard/utils/clipboard-list-key-target';

/**
 * A check, read on each key press, of whether the clipboard list owns the
 * keyboard: the list shows on the tabs page and no dialog or shortcut
 * recording has the keys.
 */
export function useIsClipboardListActive(listRef: RefObject<HTMLElement | null>): () => boolean {
	const isOnTabs = useRouterState({ select: (state) => state.location.pathname === '/' });

	return useCallback(() => {
		const isListShowing = listRef.current?.offsetParent != null;
		return isOnTabs && isListShowing && !isKeyboardTakenElsewhere();
	}, [listRef, isOnTabs]);
}
