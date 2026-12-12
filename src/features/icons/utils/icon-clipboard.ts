import { commands } from '@/bindings';

/** Pastes the text into the app that was in front before Mexboard opened. */
export async function pasteIntoPreviousApp(text: string): Promise<boolean> {
	const result = await commands.pasteTextToOtherApp(text);
	return result.status === 'ok';
}

/** Puts the text on the clipboard without pasting it anywhere. */
export async function copyToClipboard(text: string): Promise<boolean> {
	const result = await commands.writeClipboard(text);
	return result.status === 'ok';
}
