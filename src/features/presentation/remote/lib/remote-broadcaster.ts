import { nextPosition } from '../../model/deck-position';
import type { PreparedShow } from '../../player/lib/prepare-show';
import type {
	PresentationSnapshot,
	SharedPresentationState,
} from '../../present/lib/presentation-events';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import type { PresentationEndedMessage } from '../model/remote-messages';
import { sendRelayMessage } from './relay';
import { createRemoteSlideImages } from './remote-slide-images';
import { buildRemoteState } from './remote-state';
import { createStageRest } from './stage-rest';

export function createRemoteBroadcaster(
	sessionId: string,
	snapshot: PresentationSnapshot,
	show: PreparedShow,
) {
	const slideImages = createRemoteSlideImages(snapshot, show.slides);
	const stageRests = createStageRest(show.slides, show.startPosition);
	let latestSend = 0;
	let latestImage: string | null = null;

	const sendStateWith = (slideImage: string | null, shared: SharedPresentationState) =>
		sendRelayMessage(
			buildRemoteState({
				sessionId,
				title: snapshot.title,
				slides: show.slides,
				elements: snapshot.elements,
				shared,
				slideImage,
				now: Date.now(),
			}),
		);

	const sendState = async () => {
		const thisSend = ++latestSend;
		const isOvertaken = () => thisSend !== latestSend;
		const { shared } = usePresentationSessionStore.getState();
		const atRest = stageRests(shared.position);

		if (!slideImages.isDrawn(shared.position)) {
			if (latestImage) void sendStateWith(latestImage, shared);
			await atRest;
			if (isOvertaken()) return;
		}
		const image = await slideImages.draw(shared.position);
		if (isOvertaken()) return;
		latestImage = image;
		await sendStateWith(image, shared);

		await atRest;
		if (!isOvertaken()) await slideImages.draw(nextPosition(show.slides, shared.position));
	};

	const sendEnded = () => {
		const ended: PresentationEndedMessage = { kind: 'presentation-ended', sessionId };
		return sendRelayMessage(ended);
	};

	return { sendState, sendEnded };
}
