import { describe, expect, it } from 'vitest';
import { deckIdFromLibraryLink } from './library-copy-link';

describe('deckIdFromLibraryLink', () => {
	it('reads the deck id from a library link', () => {
		expect(deckIdFromLibraryLink('mexboard://library/3f2a-91c0')).toBe('3f2a-91c0');
	});

	it('ignores sign-in links, other schemes and odd ids', () => {
		expect(deckIdFromLibraryLink('mexboard://api/auth/magic-link/verify?token=x')).toBeNull();
		expect(deckIdFromLibraryLink('https://library/3f2a')).toBeNull();
		expect(deckIdFromLibraryLink('mexboard://library/../secrets')).toBeNull();
		expect(deckIdFromLibraryLink('not a link')).toBeNull();
	});
});
