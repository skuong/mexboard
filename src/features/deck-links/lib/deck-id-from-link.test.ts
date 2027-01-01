import { describe, expect, it } from 'vitest';
import { deckIdFromLink } from './deck-id-from-link';

describe('deckIdFromLink', () => {
	it('reads the deck id from a link of the asked kind', () => {
		expect(deckIdFromLink('mexboard://library/3f2a-91c0', 'library')).toBe('3f2a-91c0');
		expect(deckIdFromLink('mexboard://shared/3f2a-91c0', 'shared')).toBe('3f2a-91c0');
	});

	it('ignores every other link', () => {
		expect(deckIdFromLink('mexboard://library/3f2a', 'shared')).toBeNull();
		expect(deckIdFromLink('mexboard://api/auth/magic-link/verify?token=x', 'library')).toBeNull();
		expect(deckIdFromLink('https://library/3f2a', 'library')).toBeNull();
		expect(deckIdFromLink('mexboard://library/../secrets', 'library')).toBeNull();
		expect(deckIdFromLink('not a link', 'library')).toBeNull();
	});
});
