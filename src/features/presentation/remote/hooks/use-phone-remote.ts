import { useEffect } from 'react';
import { beforePresentationEnds } from '../../present/lib/before-end';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import { handlePhoneMessage } from '../lib/handle-phone-message';
import { listenForRelayMessages } from '../lib/relay';
import { createRemoteBroadcaster } from '../lib/remote-broadcaster';
import { phoneMessageSchema } from '../model/remote-messages';

/** Sent again this often, so a phone knows the presentation is still on. */
const HEARTBEAT_MS = 20_000;

/**
 * Lets the user's Mexboard phone work as a remote: tells it where the deck is
 * on every change, and moves the deck or the laser when it asks. Runs in one
 * presentation window only, the audience's.
 */
export function usePhoneRemote(enabled: boolean) {
	const show = usePresentationSessionStore((state) => state.show);
	const snapshot = usePresentationSessionStore((state) => state.snapshot);

	useEffect(() => {
		if (!enabled || !show || !snapshot) return;
		const sessionId = crypto.randomUUID();
		const remote = createRemoteBroadcaster(sessionId, snapshot, show);
		const sendState = () => void remote.sendState();

		sendState();
		const stopWatching = usePresentationSessionStore.subscribe((state, previous) => {
			if (state.shared !== previous.shared) sendState();
		});
		const heartbeat = window.setInterval(sendState, HEARTBEAT_MS);
		const listening = listenForRelayMessages(({ body }) => {
			const message = phoneMessageSchema.safeParse(body);
			if (!message.success) return;
			if (message.data.kind === 'presentation-hello') sendState();
			else handlePhoneMessage(message.data, sessionId);
		});
		const stopEndTask = beforePresentationEnds(remote.sendEnded);

		return () => {
			stopWatching();
			window.clearInterval(heartbeat);
			void listening.then((stop) => stop());
			stopEndTask();
		};
	}, [enabled, show, snapshot]);
}
