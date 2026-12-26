import { emit } from '@tauri-apps/api/event';
import { beforeEach, expect, it } from 'vitest';
import { renderHook } from 'vitest-browser-react';
import { installFakeTauri } from '@/test/browser/fake-tauri';
import { useWindowEvent } from './use-window-event';

const heard: string[] = [];

/** Notes each clip the app announces, under the name of whoever listens right now. */
function useNotedClips({ listener } = { listener: 'first' }) {
	useWindowEvent<string>('clip-copied', (clip) => heard.push(`${listener}: ${clip}`));
}

beforeEach(() => {
	heard.length = 0;
	installFakeTauri();
});

it('calls the newest callback without listening again', async () => {
	const { rerender } = await renderHook(useNotedClips, { initialProps: { listener: 'first' } });
	await emit('clip-copied', 'one');
	await rerender({ listener: 'second' });
	await emit('clip-copied', 'two');
	expect(heard).toEqual(['first: one', 'second: two']);
});

it('stops listening when the component goes away', async () => {
	const { unmount } = await renderHook(useNotedClips);
	await emit('clip-copied', 'one');
	await unmount();
	await emit('clip-copied', 'two');
	expect(heard).toEqual(['first: one']);
});
