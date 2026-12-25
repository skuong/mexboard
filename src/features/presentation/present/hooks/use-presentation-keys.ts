import { useEffect } from 'react';
import { presentationActions } from '../lib/presentation-actions';

const ACTION_BY_KEY: Record<string, () => void> = {
	ArrowRight: presentationActions.next,
	ArrowDown: presentationActions.next,
	PageDown: presentationActions.next,
	' ': presentationActions.next,
	Enter: presentationActions.next,
	ArrowLeft: presentationActions.previous,
	ArrowUp: presentationActions.previous,
	PageUp: presentationActions.previous,
	Backspace: presentationActions.previous,
	Home: () => presentationActions.goToSlide(0),
	End: () => presentationActions.goToSlide(Number.MAX_SAFE_INTEGER),
	'.': presentationActions.toggleBlackout,
	Escape: () => void presentationActions.end(),
};

/**
 * The keys every presenter and clicker counts on, which can't be changed.
 * Typing a slide number and Enter jumps to that slide. The letters are in
 * usePresentingShortcuts.
 */
export function usePresentationKeys() {
	useEffect(() => {
		let typedNumber = '';
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.metaKey || event.ctrlKey || event.altKey) return;
			if (event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLInputElement)
				return;
			if (/^\d$/.test(event.key)) {
				typedNumber += event.key;
				return;
			}
			if (event.key === 'Enter' && typedNumber) {
				presentationActions.goToSlide(Number(typedNumber) - 1);
				typedNumber = '';
				return;
			}
			typedNumber = '';
			const action = ACTION_BY_KEY[event.key];
			if (!action) return;
			event.preventDefault();
			action();
		};
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, []);
}
