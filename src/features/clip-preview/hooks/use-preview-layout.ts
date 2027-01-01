import { useSyncExternalStore } from 'react';
import type { PreviewLayout } from '@/bindings';
import { usePreviewPaneStore } from '@/features/clip-preview/stores/preview-pane-store';

const ROOM_FOR_PANE_BESIDE_LIST = '(min-width: 720px)';

function subscribeToWindowWidth(onChange: () => void) {
	const query = window.matchMedia(ROOM_FOR_PANE_BESIDE_LIST);
	query.addEventListener('change', onChange);
	return () => query.removeEventListener('change', onChange);
}

function hasRoomBesideList() {
	return window.matchMedia(ROOM_FOR_PANE_BESIDE_LIST).matches;
}

export function usePreviewLayout(): PreviewLayout {
	const requestedLayout = usePreviewPaneStore((state) => state.layout);
	const windowHasRoom = useSyncExternalStore(subscribeToWindowWidth, hasRoomBesideList);
	return requestedLayout === 'beside' && windowHasRoom ? 'beside' : 'over';
}
