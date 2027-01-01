import { platform } from '@tauri-apps/plugin-os';
import { useEffect } from 'react';
import { readClipboardImage } from '../lib/clipboard-image';
import { isCanvasPaste, mayHideAnImage } from '../lib/paste-target';
import { createReplayedPaste, isReplayedPaste, readPastedText } from '../lib/replayed-paste';

function hideFromExcalidraw(event: ClipboardEvent) {
	event.preventDefault();
	event.stopImmediatePropagation();
}

function replayWithClipboardImage(event: ClipboardEvent) {
	hideFromExcalidraw(event);
	const text = readPastedText(event.clipboardData);
	void readClipboardImage().then((image) => {
		document.dispatchEvent(createReplayedPaste(text, image));
	});
}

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
