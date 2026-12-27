import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildDeck } from '../../model/deck';
import { START_POSITION } from '../../model/deck-position';
import { animated, frame, step } from '../../model/testing/scene-fixtures';
import type { PreparedShow } from '../../player/lib/prepare-show';
import { presentationActions } from '../../present/lib/presentation-actions';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import { handlePhoneMessage } from './handle-phone-message';
import { onPhoneViewChange } from './on-phone-view-change';

vi.mock('@tauri-apps/api/event', () => ({ emit: vi.fn() }));
vi.mock('@tauri-apps/api/window', () => ({ getCurrentWindow: () => ({ label: 'audience' }) }));

const sessionId = 'session';
const show: PreparedShow = {
	slides: buildDeck([
		frame('one'),
		animated('a', 'one', step('a')),
		frame('two', { x: 2000, name: 'Sync' }),
	]),
	layers: [],
	morphs: {},
	theme: 'light',
	background: '#ffffff',
	startPosition: START_POSITION,
};

const touchPad = (point: { x: number; y: number } | null) =>
	handlePhoneMessage({ kind: 'presentation-laser', sessionId, point }, sessionId);
const pressNext = () =>
	handlePhoneMessage({ kind: 'presentation-command', sessionId, command: 'next' }, sessionId);
const session = () => usePresentationSessionStore.getState();

describe('onPhoneViewChange', () => {
	const onChange = vi.fn();
	let stopWatching: () => void;

	beforeEach(() => {
		usePresentationSessionStore.setState({ ...session(), show });
		onChange.mockReset();
		stopWatching = onPhoneViewChange(onChange);
	});
	afterEach(() => {
		stopWatching();
		usePresentationSessionStore.setState(usePresentationSessionStore.getInitialState(), true);
	});

	it('stays quiet while a finger lands on the pad, moves and lifts', () => {
		touchPad({ x: 0.2, y: 0.2 });
		expect(session().shared.laserOn).toBe(true);
		touchPad({ x: 0.4, y: 0.4 });
		touchPad(null);
		expect(session().shared.laserOn).toBe(false);
		expect(onChange).not.toHaveBeenCalled();
	});

	it('stays quiet when another window repeats the same state', () => {
		session().setShared(structuredClone(session().shared));
		expect(onChange).not.toHaveBeenCalled();
	});

	it('calls back for each new click and slide', () => {
		pressNext();
		expect(session().shared.position).toEqual({ slideIndex: 0, clickIndex: 1 });
		expect(onChange).toHaveBeenCalledTimes(1);
		pressNext();
		expect(session().shared.position).toEqual({ slideIndex: 1, clickIndex: 0 });
		expect(onChange).toHaveBeenCalledTimes(2);
	});

	it('calls back when the timer is paused or reset', () => {
		presentationActions.toggleTimerPause();
		expect(onChange).toHaveBeenCalledTimes(1);
		vi.spyOn(Date, 'now').mockReturnValueOnce(1);
		presentationActions.resetTimer();
		expect(onChange).toHaveBeenCalledTimes(2);
	});
});
