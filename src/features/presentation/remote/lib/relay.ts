import { listen } from '@tauri-apps/api/event';
import { commands } from '@/bindings';

/** A relay message from another of the user's devices, already opened. */
export type ReceivedRelayMessage = { fromDeviceId: string; body: unknown };

/**
 * Sends a message straight to the user's other connected devices, or to the
 * chosen ones. Resolves false when it couldn't go, such as while offline.
 */
export async function sendRelayMessage(body: unknown, toDeviceIds?: string[]): Promise<boolean> {
	const result = await commands.sendRelayMessage(JSON.stringify(body), toDeviceIds ?? null);
	return result.status === 'ok';
}

/** Calls back with each relay message this device gets. Returns a function that stops listening. */
export function listenForRelayMessages(onMessage: (message: ReceivedRelayMessage) => void) {
	return listen<ReceivedRelayMessage>('relay::message', (event) => onMessage(event.payload));
}
