import {
	type PresentationTab,
	usePresentationEditorStore,
} from '../../stores/presentation-editor-store';
import { goToSlide } from '../lib/go-to-slide';
import { PRESENTATION_SIDEBAR_NAME } from '../lib/sidebar-name';

/** Opens the presentation panel on the given tab, and keeps the slide clear of it. */
export function openPresentationPanel(tab: PresentationTab, frameId: string) {
	const { api, setActiveTab } = usePresentationEditorStore.getState();
	if (!api) return;
	setActiveTab(tab);
	api.toggleSidebar({ name: PRESENTATION_SIDEBAR_NAME, force: true });
	goToSlide(api, frameId);
}
