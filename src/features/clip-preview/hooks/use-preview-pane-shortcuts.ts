import { useHotkey } from '@tanstack/react-hotkeys';
import { useRouterState } from '@tanstack/react-router';
import { type RefObject, useEffect } from 'react';
import { usePreviewPaneStore } from '@/features/clip-preview/stores/preview-pane-store';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import {
	isClipboardListKey,
	isInClipboardSearch,
} from '@/features/clipboard/utils/clipboard-list-key-target';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';

/**
 * The preview shortcut, and Space outside the search box, show or hide the
 * preview of the selected clip (the top one when none is selected). Escape
 * closes an open preview before it reaches the search box.
 */
export function usePreviewPaneShortcuts(listRef: RefObject<HTMLElement | null>, ids: number[]) {
	const { hotkeys } = useHotkeysConfig();
	const isOnTabs = useRouterState({ select: (state) => state.location.pathname === '/' });

	useEffect(() => {
		const togglePreviewOnSpace = (event: KeyboardEvent) => {
			const isListShowing = listRef.current?.offsetParent != null;
			if (event.key !== ' ' || !isOnTabs || !isListShowing || !isClipboardListKey(event)) return;
			if (isInClipboardSearch(event.target as Element)) return;
			event.preventDefault();
			togglePreviewOf(ids);
		};
		window.addEventListener('keydown', togglePreviewOnSpace);
		return () => window.removeEventListener('keydown', togglePreviewOnSpace);
	}, [listRef, ids, isOnTabs]);

	useHotkey(hotkeys.togglePreview, () => togglePreviewOf(ids), {
		enabled: isOnTabs,
		ignoreInputs: false,
	});

	useEffect(() => {
		const closePreviewOnEscape = (event: KeyboardEvent) => {
			if (event.key !== 'Escape' || event.isComposing || !usePreviewPaneStore.getState().isOpen) {
				return;
			}
			event.preventDefault();
			event.stopPropagation();
			void usePreviewPaneStore.getState().close();
		};
		window.addEventListener('keydown', closePreviewOnEscape, { capture: true });
		return () => window.removeEventListener('keydown', closePreviewOnEscape, { capture: true });
	}, []);
}

function togglePreviewOf(ids: number[]) {
	const { selectedId, select } = useSelectedClipboardItemStore.getState();
	const topId = ids[0];
	if (selectedId === null && topId !== undefined) select(topId);
	if (useSelectedClipboardItemStore.getState().selectedId === null) return;
	void usePreviewPaneStore.getState().toggle();
}
