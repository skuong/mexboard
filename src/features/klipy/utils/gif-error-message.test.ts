import { describe, expect, it } from 'vitest';
import { gifErrorMessage, isKlipyError } from '@/features/klipy/utils/gif-error-message';

describe('gifErrorMessage', () => {
	it('explains a build made without a KLIPY key', () => {
		expect(gifErrorMessage({ kind: 'missingApiKey' })).toContain('without a KLIPY API key');
	});

	it('tells the user to check their connection on a network error', () => {
		expect(gifErrorMessage({ kind: 'network', message: 'timed out' })).toContain('connection');
	});

	it('falls back to a general message for errors that are not from KLIPY', () => {
		expect(gifErrorMessage(new Error('boom'))).toBe('Could not load GIFs.');
		expect(gifErrorMessage(undefined)).toBe('Could not load GIFs.');
	});
});

describe('isKlipyError', () => {
	it('recognises errors sent by the Rust side', () => {
		expect(isKlipyError({ kind: 'rateLimited' })).toBe(true);
		expect(isKlipyError('rateLimited')).toBe(false);
		expect(isKlipyError(null)).toBe(false);
	});
});
