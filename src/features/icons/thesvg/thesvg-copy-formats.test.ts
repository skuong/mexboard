import { describe, expect, it } from 'vitest';
import { thesvgMarkdown } from '@/features/icons/thesvg/thesvg-copy-formats';

describe('thesvgMarkdown', () => {
	it('builds a Markdown image of the logo', () => {
		expect(thesvgMarkdown('GitHub', 'https://thesvg.org/icons/github/default.svg')).toBe(
			'![GitHub](https://thesvg.org/icons/github/default.svg)',
		);
	});

	it('escapes brackets in the title', () => {
		expect(thesvgMarkdown('A [B]', 'u')).toBe('![A \\[B\\]](u)');
	});
});
