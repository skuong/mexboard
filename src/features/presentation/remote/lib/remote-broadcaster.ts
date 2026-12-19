import type { PreparedShow } from '../../player/lib/prepare-show';
import type { PresentationSnapshot } from '../../present/lib/presentation-events';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import type { PresentationEndedMessage } from '../model/remote-messages';
import { sendRelayMessage } from './relay';
import { createRemoteSlideImages } from './remote-slide-images';
import { buildRemoteState } from './remote-state';

/**
 * Tells the user's phones where the presentation is. A state that a newer
 * one overtook while its picture was drawn isn't sent.
 */
export function createRemoteBroadcaster(
	sessionId: string,
	snapshot: PresentationSnapshot,
	show: PreparedShow,
) {
	const slideImage = createRemoteSlideImages(snapshot, show.slides);
	let latestSend = 0;

	const sendState = async () => {
		const thisSend = ++latestSend;
		const { shared } = usePresentationSessionStore.getState();
		const image = await slideImage(shared.position);
		if (thisSend !== latestSend) return;
		const state = buildRemoteState({
			sessionId,
			title: snapshot.title,
			slides: show.slides,
			elements: snapshot.elements,
			shared,
			slideImage: image,
			now: Date.now(),
		});
		await sendRelayMessage(state);
	};

	const sendEnded = () => {
		const ended: PresentationEndedMessage = { kind: 'presentation-ended', sessionId };
		return sendRelayMessage(ended);
	};

	return { sendState, sendEnded };
}
