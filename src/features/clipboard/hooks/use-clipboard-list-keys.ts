import { useRouterState } from '@tanstack/react-router';
import { type RefObject, useEffect } from 'react';
import { commands } from '@/bindings';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import {
	isClipboardListKey,
	isInClipboardSearch,
} from '@/features/clipboard/utils/clipboard-list-key-target';
import { type SelectionStep, stepSelection } from '@/features/clipboard/utils/step-selection';

const STEP_KEYS: Partial<Record<string, SelectionStep>> = {
	ArrowDown: 'next',
	ArrowUp: 'previous',
};

/**
 * Up and Down select clips, and Enter pastes the selected one, while the
 * clipboard list shows. The search box keeps its own Enter.
 */
export function useClipboardListKeys(listRef: RefObject<HTMLElement | null>, ids: number[]) {
	const isOnTabs = useRouterState({ select: (state) => state.location.pathname === '/' });

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			const isListShowing = listRef.current?.offsetParent != null;
			if (!isOnTabs || !isListShowing || !isClipboardListKey(event)) return;

			const { selectedId, select } = useSelectedClipboardItemStore.getState();
			const step = STEP_KEYS[event.key];
			if (step) {
				event.preventDefault();
				const nextId = stepSelection(ids, selectedId, step);
				if (nextId !== null) select(nextId);
				return;
			}
			const isEnterOnPage = event.key === 'Enter' && !isInClipboardSearch(event.target as Element);
			if (isEnterOnPage && selectedId !== null) {
				event.preventDefault();
				void commands.pasteClipboardToOtherApp(selectedId);
			}
		};
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [listRef, ids, isOnTabs]);
}
