import { commands } from '@/bindings';

export async function pasteIntoPreviousApp(text: string): Promise<boolean> {
	const result = await commands.pasteTextToOtherApp(text);
	return result.status === 'ok';
}

export async function copyToClipboard(text: string): Promise<boolean> {
	const result = await commands.writeClipboard(text);
	return result.status === 'ok';
}
