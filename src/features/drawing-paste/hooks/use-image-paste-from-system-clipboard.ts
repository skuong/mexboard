import { platform } from '@tauri-apps/plugin-os';
import { useEffect } from 'react';
import { readClipboardImage } from '../lib/clipboard-image';
import { isCanvasPaste, mayHideAnImage } from '../lib/paste-target';
import { createReplayedPaste, isReplayedPaste, readPastedText } from '../lib/replayed-paste';

function replayWithClipboardImage(event: ClipboardEvent) {
	// Stop Excalidraw seeing the paste until the image, if any, has been read.
	event.preventDefault();
	event.stopImmediatePropagation();
	const text = readPastedText(event.clipboardData);
	void readClipboardImage().then((image) => {
		document.dispatchEvent(createReplayedPaste(text, image));
	});
}

/**
 * Lets Ctrl+V paste images on Linux, where the paste event arrives without
 * them: the image is read from the system clipboard and pasted as Excalidraw
 * would have pasted it.
 */
export function useImagePasteFromSystemClipboard() {
	useEffect(() => {
		if (platform() !== 'linux') return;
		const handlePaste = (event: ClipboardEvent) => {
			if (isReplayedPaste(event)) return;
			if (!isCanvasPaste(document.activeElement)) return;
			if (!mayHideAnImage(event.clipboardData)) return;
			replayWithClipboardImage(event);
		};
		document.addEventListener('paste', handlePaste, { capture: true });
		return () => document.removeEventListener('paste', handlePaste, { capture: true });
	}, []);
}
