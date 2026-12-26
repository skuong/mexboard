import { commands } from '@/bindings';

/** Pastes the text into the app that was in front before Mexboard opened. */
export async function pasteIntoPreviousApp(text: string): Promise<boolean> {
	const result = await commands.pasteTextToOtherApp(text);
	return result.status === 'ok';
}

export async function copyToClipboard(text: string): Promise<boolean> {
	const result = await commands.writeClipboard(text);
	return result.status === 'ok';
}
