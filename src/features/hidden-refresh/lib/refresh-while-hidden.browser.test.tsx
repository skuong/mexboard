import { focusManager, QueryClient } from '@tanstack/react-query';
import { clearMocks, mockIPC } from '@tauri-apps/api/mocks';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { usePickedClipsStore } from '@/features/clip-picking/stores/picked-clips-store';
import { useAppUpdateStore } from '@/features/updates/stores/app-update-store';
import { refreshWhileHidden } from './refresh-while-hidden';

const FIVE_MINUTES = 5 * 60 * 1000;

const refreshRequests = vi.fn();
let stop: () => void;

function hideWindowFor(milliseconds: number) {
	focusManager.setFocused(false);
	vi.advanceTimersByTime(milliseconds);
}

beforeEach(() => {
	vi.useFakeTimers();
	mockIPC((command) => {
		if (command === 'refresh_hidden_window') refreshRequests();
	});
	focusManager.setFocused(true);
	stop = refreshWhileHidden(new QueryClient());
});

afterEach(() => {
	stop();
	refreshRequests.mockClear();
	usePickedClipsStore.getState().clearPicks();
	useAppUpdateStore.setState({ status: { step: 'idle' } });
	window.location.hash = '';
	document.body.replaceChildren();
	clearMocks();
	vi.useRealTimers();
});

it('refreshes the page once after five minutes hidden', () => {
	hideWindowFor(FIVE_MINUTES - 1);
	expect(refreshRequests).not.toHaveBeenCalled();

	vi.advanceTimersByTime(FIVE_MINUTES);
	expect(refreshRequests).toHaveBeenCalledOnce();
});

it('waits again from the start when the window was opened in between', () => {
	hideWindowFor(FIVE_MINUTES - 1);
	focusManager.setFocused(true);
	vi.advanceTimersByTime(FIVE_MINUTES);
	hideWindowFor(FIVE_MINUTES - 1);

	expect(refreshRequests).not.toHaveBeenCalled();
});

it.each([
	['a dialog is open', () => document.body.insertAdjacentHTML('beforeend', '<p role="dialog" />')],
	['Settings is open', () => (window.location.hash = '#/settings')],
	['clips are picked', () => usePickedClipsStore.getState().togglePick(1)],
	[
		'an update is ready',
		() => useAppUpdateStore.setState({ status: { step: 'ready-to-restart', update: {} as never } }),
	],
])('keeps the page while %s', (_situation, start) => {
	start();
	hideWindowFor(FIVE_MINUTES);

	expect(refreshRequests).not.toHaveBeenCalled();
});
