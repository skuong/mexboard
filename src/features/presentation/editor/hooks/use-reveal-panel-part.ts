import { useEffect, useEffectEvent } from 'react';
import {
	type PresentationPanelPart,
	usePresentationEditorStore,
} from '../../stores/presentation-editor-store';

/** Runs `reveal` when a button outside the panel asks for this part, once the part is on the page. */
export function useRevealPanelPart(part: PresentationPanelPart, reveal: () => void) {
	const requested = usePresentationEditorStore((state) => state.panelPartToReveal === part);
	const onRequested = useEffectEvent(reveal);

	useEffect(() => {
		if (!requested) return;
		onRequested();
		usePresentationEditorStore.getState().setPanelPartToReveal(null);
	}, [requested]);
}
