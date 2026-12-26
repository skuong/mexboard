import {
	type PresentationPanelPart,
	usePresentationEditorStore,
} from '../../stores/presentation-editor-store';
import { goToSlide } from '../lib/go-to-slide';
import { PRESENTATION_SIDEBAR_NAME } from '../lib/sidebar-name';

export function openPresentationPanel(part: PresentationPanelPart, frameId: string) {
	const { api, setPanelPartToReveal } = usePresentationEditorStore.getState();
	if (!api) return;
	setPanelPartToReveal(part);
	api.toggleSidebar({ name: PRESENTATION_SIDEBAR_NAME, force: true });
	// The panel may now cover the slide, so fit it in the canvas that's left.
	goToSlide(api, frameId);
}
