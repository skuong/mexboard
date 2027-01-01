import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildDeck } from '../../model/deck';
import { START_POSITION } from '../../model/deck-position';
import { frame } from '../../model/testing/scene-fixtures';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import { handlePhoneMessage } from './handle-phone-message';

vi.mock('@tauri-apps/api/event', () => ({ emit: vi.fn() }));
vi.mock('@tauri-apps/api/window', () => ({ getCurrentWindow: () => ({ label: 'audience' }) }));

const session = () => usePresentationSessionStore.getState();
const touchPad = (point: { x: number; y: number } | null) =>
	handlePhoneMessage({ kind: 'presentation-laser', sessionId: 'now', point }, 'now');
const pressNext = (sessionId: string) =>
	handlePhoneMessage({ kind: 'presentation-command', sessionId, command: 'next' }, 'now');

describe('handlePhoneMessage', () => {
	beforeEach(() => {
		const show = {
			slides: buildDeck([frame('one'), frame('two', { x: 2000 })]),
			layers: [],
			morphs: {},
			theme: 'light' as const,
			background: '#ffffff',
			startPosition: START_POSITION,
		};
		usePresentationSessionStore.setState({ ...session(), show });
	});
	afterEach(() =>
		usePresentationSessionStore.setState(usePresentationSessionStore.getInitialState(), true),
	);

	it('moves the deck', () => {
		pressNext('now');
		expect(session().shared.position.slideIndex).toBe(1);
	});

	it('ignores a phone that still controls an earlier presentation', () => {
		pressNext('yesterday');
		expect(session().shared.position).toEqual(START_POSITION);
	});

	it('turns the laser on under the finger and off once it lifts', () => {
		touchPad({ x: 0.5, y: 0.5 });
		expect(session().shared.laserOn).toBe(true);
		expect(session().laser).toMatchObject({ x: 800, y: 450, glides: false });
		touchPad(null);
		expect(session().shared.laserOn).toBe(false);
	});
});
