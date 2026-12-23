import { useEffect } from 'react';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { startPresentation, startRehearsal } from '../lib/start-presentation';
import { useCurrentSlide } from './use-current-slide';

/** F5 presents from the start, Shift+F5 from the current slide and Alt+F5 rehearses, as in most slide apps. */
export function usePresentShortcuts() {
	const currentSlide = useCurrentSlide();
	const currentFrameId =
		currentSlide && !currentSlide.settings.hidden ? currentSlide.frameId : null;

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key !== 'F5') return;
			const { api, slides } = usePresentationEditorStore.getState();
			event.preventDefault();
			if (!api || !slides.some((slide) => !slide.settings.hidden)) return;
			if (event.altKey) void startRehearsal(api);
			else if (event.shiftKey) void startPresentation(api, currentFrameId);
			else void startPresentation(api);
		};
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [currentFrameId]);
}
