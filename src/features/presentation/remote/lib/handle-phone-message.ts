import type { DeckSlide } from '../../model/deck';
import { presentationActions } from '../../present/lib/presentation-actions';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import type { PhoneMessage } from '../model/remote-messages';

export function handlePhoneMessage(
	message: Exclude<PhoneMessage, { kind: 'presentation-hello' }>,
	sessionId: string,
) {
	if (message.sessionId !== sessionId) return;
	if (message.kind === 'presentation-command') {
		return message.command === 'next' ? presentationActions.next() : presentationActions.previous();
	}

	const { show, shared } = usePresentationSessionStore.getState();
	if (!message.point) return presentationActions.setLaserOn(false);
	const slide = show?.slides[shared.position.slideIndex];
	if (!slide) return;
	const isAlreadyPointing = shared.laserOn;
	presentationActions.pointLaser(pointOnSlide(slide, message.point), isAlreadyPointing);
	if (!isAlreadyPointing) presentationActions.setLaserOn(true);
}

export function pointOnSlide(slide: DeckSlide, point: { x: number; y: number }) {
	return {
		x: slide.rect.x + point.x * slide.rect.width,
		y: slide.rect.y + point.y * slide.rect.height,
	};
}
