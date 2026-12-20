import { describe, expect, it } from 'vitest';
import { parseEmails } from './parse-emails';

describe('parseEmails', () => {
	it('splits on commas, semicolons and spaces, and drops repeats', () => {
		expect(
			parseEmails('Lina@example.com, sam@example.com;lina@example.com  dara@example.org'),
		).toEqual({
			emails: ['lina@example.com', 'sam@example.com', 'dara@example.org'],
			invalid: [],
		});
	});

	it('keeps what is not an email apart', () => {
		expect(parseEmails('lina@example.com sam')).toEqual({
			emails: ['lina@example.com'],
			invalid: ['sam'],
		});
	});
});
