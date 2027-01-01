import { listen } from '@tauri-apps/api/event';
import { commands } from '@/bindings';

export type ReceivedRelayMessage = { fromDeviceId: string; body: unknown };

export async function sendRelayMessage(body: unknown, toDeviceIds?: string[]): Promise<boolean> {
	const result = await commands.sendRelayMessage(JSON.stringify(body), toDeviceIds ?? null);
	return result.status === 'ok';
}

export function listenForRelayMessages(onMessage: (message: ReceivedRelayMessage) => void) {
	return listen<ReceivedRelayMessage>('relay::message', (event) => onMessage(event.payload));
}
