import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { addSlide } from '../lib/add-slide';
import { goToSlide } from '../lib/go-to-slide';

export function addSlideAndGoToIt() {
	const { api, slides } = usePresentationEditorStore.getState();
	if (api) goToSlide(api, addSlide(api, slides));
}
