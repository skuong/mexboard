import { useSyncExternalStore } from 'react';
import type { PreviewLayout } from '@/bindings';
import { usePreviewPaneStore } from '@/features/clip-preview/stores/preview-pane-store';

/** The 400 px list plus the narrowest pane that still reads well beside it. */
const ROOM_FOR_PANE_BESIDE_LIST = '(min-width: 720px)';

function subscribeToWindowWidth(onChange: () => void) {
	const query = window.matchMedia(ROOM_FOR_PANE_BESIDE_LIST);
	query.addEventListener('change', onChange);
	return () => query.removeEventListener('change', onChange);
}

function hasRoomBesideList() {
	return window.matchMedia(ROOM_FOR_PANE_BESIDE_LIST).matches;
}

/**
 * Where the open pane shows. It goes beside the list only once the window has
 * really widened, because a compositor can turn the request down, and a pane
 * beside a list in a narrow window would push the list off to the side.
 */
export function usePreviewLayout(): PreviewLayout {
	const requestedLayout = usePreviewPaneStore((state) => state.layout);
	const windowHasRoom = useSyncExternalStore(subscribeToWindowWidth, hasRoomBesideList);
	return requestedLayout === 'beside' && windowHasRoom ? 'beside' : 'over';
}
