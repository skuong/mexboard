import type { KlipyError } from '@/bindings';

export function isKlipyError(error: unknown): error is KlipyError {
	return typeof error === 'object' && error !== null && 'kind' in error;
}

/** A message for the GIF tab when loading GIFs failed. */
export function gifErrorMessage(error: unknown): string {
	if (!isKlipyError(error)) return 'Could not load GIFs.';
	switch (error.kind) {
		case 'missingApiKey':
			return 'GIFs are not available in this build: it was made without a KLIPY API key.';
		case 'invalidApiKey':
			return 'KLIPY rejected this build’s API key.';
		case 'rateLimited':
			return 'KLIPY is getting too many requests. Try again in a moment.';
		case 'network':
			return 'Could not reach KLIPY. Check your connection.';
		case 'badResponse':
			return 'KLIPY sent an unexpected response. Try again later.';
	}
}
