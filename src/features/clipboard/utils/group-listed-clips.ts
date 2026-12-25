import type { Clipboard } from '@/bindings';

export type ClipSection = {
	/** Null for clips listed under no heading. */
	title: 'Pinned' | 'Earlier' | null;
	clips: Clipboard[];
};

/**
 * Splits the whole history, which lists the newest clip, then the pinned ones,
 * then the rest, into the sections the list shows. Without pinned clips below
 * the newest one there is nothing to tell apart, so no section gets a heading.
 */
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
