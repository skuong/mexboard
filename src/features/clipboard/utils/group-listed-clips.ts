import type { Clipboard } from '@/bindings';

export type ClipSection = {
	title: 'Pinned' | 'Earlier' | null;
	clips: Clipboard[];
};

export function groupListedClips(clips: Clipboard[]): ClipSection[] {
	const [newestClip, ...olderClips] = clips;
	const pinnedClips = olderClips.filter((clip) => clip.is_favorite);
	if (!newestClip || pinnedClips.length === 0) return [{ title: null, clips }];

	const earlierClips = olderClips.filter((clip) => !clip.is_favorite);
	const sections: ClipSection[] = [
		{ title: null, clips: [newestClip] },
		{ title: 'Pinned', clips: pinnedClips },
		{ title: 'Earlier', clips: earlierClips },
	];
	return sections.filter((section) => section.clips.length > 0);
}
