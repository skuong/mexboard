import { describe, expect, it } from 'vitest';
import type { Clipboard } from '@/bindings';
import { groupListedClips } from '@/features/clipboard/utils/group-listed-clips';

const clip = (id: number, isPinned = false) => ({ id, is_favorite: isPinned }) as Clipboard;

const summarize = (clips: Clipboard[]) =>
	groupListedClips(clips).map(({ title, clips }) => [title, clips.map(({ id }) => id)]);

describe('groupListedClips', () => {
	it('puts the pinned and earlier clips under headings, below the newest', () => {
		expect(summarize([clip(9), clip(4, true), clip(2, true), clip(8), clip(7)])).toEqual([
			[null, [9]],
			['Pinned', [4, 2]],
			['Earlier', [8, 7]],
		]);
	});

	it('shows no headings when nothing below the newest clip is pinned', () => {
		expect(summarize([clip(9, true), clip(8)])).toEqual([[null, [9, 8]]]);
	});

	it('leaves out Earlier when every older clip is pinned', () => {
		expect(summarize([clip(9), clip(4, true)])).toEqual([
			[null, [9]],
			['Pinned', [4]],
		]);
	});
});
