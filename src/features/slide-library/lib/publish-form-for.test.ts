import { describe, expect, it } from 'vitest';
import { publishFormFor } from './publish-form-for';
import type { OwnedPublicDeck } from './slide-library-api';

const publishedDeck: OwnedPublicDeck = {
	id: 'deck',
	slug: 'ocean-currents',
	title: 'Ocean currents',
	description: 'How water moves',
	tags: ['ocean'],
	visibility: 'unlisted',
	allowCopy: false,
	includeNotes: true,
	status: 'live',
	currentVersion: 2,
	viewCount: 10,
	copyCount: 1,
};

describe('publishFormFor', () => {
	it("starts a first publish from the drawing's title", () => {
		expect(publishFormFor('Notes', null).title).toBe('Notes');
	});

	it("starts a new version from the deck's settings", () => {
		const { title, description, tags, visibility, allowCopy, includeNotes } = publishedDeck;
		expect(publishFormFor('Notes', publishedDeck)).toMatchObject({
			title,
			description,
			tags,
			visibility,
			allowCopy,
			includeNotes,
		});
	});

	it('asks the author to accept the library rules again for every version', () => {
		expect(publishFormFor('Notes', publishedDeck).acceptedLibraryRules).toBe(false);
	});
});
