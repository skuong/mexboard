import { useEffect } from 'react';
import { isPressMeantForExcalidraw } from '../drawing/excalidraw-keys';
import { useHeldKeysStore } from './held-keys-store';
import { resendAsLatin } from './latin-keys';
import { buttonAt, isTyping } from './press-target';

const CAPTURE = { capture: true };

/** Follows which keys are down, first in line for every press in the window. */
export function useHeldKeys() {
	useEffect(() => {
		const { press, release, releaseAll } = useHeldKeysStore.getState();
		let clickedButton: HTMLElement | null = null;

		/** Space presses a button reached with the keyboard, but not one that was just clicked. */
		const pressesButton = ({ code, target }: KeyboardEvent) => {
			const button = buttonAt(target);
			if (code !== 'Space' || !button || 'recordingHotkey' in button.dataset) return false;
			return button !== clickedButton;
		};
		const onKeyDown = (event: KeyboardEvent) => {
			if (isPressMeantForExcalidraw() || isTyping(event.target) || pressesButton(event)) return;
			if (resendAsLatin(event)) return;
			if (event.code === 'Space' && buttonAt(event.target) === clickedButton)
				document.querySelector<HTMLElement>('.excalidraw')?.focus();
			press(event.code);
		};
		const onKeyUp = (event: KeyboardEvent) => {
			release(event.code);
			resendAsLatin(event);
		};
		const onPointerDown = (event: PointerEvent) => {
			clickedButton = buttonAt(event.target);
		};

		window.addEventListener('keydown', onKeyDown, CAPTURE);
		window.addEventListener('keyup', onKeyUp, CAPTURE);
		window.addEventListener('pointerdown', onPointerDown, CAPTURE);
		window.addEventListener('blur', releaseAll);
		return () => {
			window.removeEventListener('keydown', onKeyDown, CAPTURE);
			window.removeEventListener('keyup', onKeyUp, CAPTURE);
			window.removeEventListener('pointerdown', onPointerDown, CAPTURE);
			window.removeEventListener('blur', releaseAll);
			releaseAll();
		};
	}, []);
}
