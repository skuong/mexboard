import type { DeckSlide } from '../../model/deck';
import { presentationActions } from '../../present/lib/presentation-actions';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import type { PhoneMessage } from '../model/remote-messages';

/**
 * Does what a phone asked: moves the deck or the laser. A phone's finger on
 * the touchpad turns the laser on, and lifting it turns the laser off again.
 * Messages meant for another presentation are ignored.
 */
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
	// The point goes first, so a dot that appears starts there instead of gliding from its last spot.
	presentationActions.pointLaser(pointOnSlide(slide, message.point), true);
	if (!shared.laserOn) presentationActions.setLaserOn(true);
}

/** A point given from 0 to 1 across and down the slide, in scene coordinates. */
export function pointOnSlide(slide: DeckSlide, point: { x: number; y: number }) {
	return {
		x: slide.rect.x + point.x * slide.rect.width,
		y: slide.rect.y + point.y * slide.rect.height,
	};
}
