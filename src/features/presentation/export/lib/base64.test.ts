import { describe, expect, it } from 'vitest';
import { toBase64 } from './base64';

describe('toBase64', () => {
	it('encodes like the standard alphabet', () => {
		expect(toBase64(new TextEncoder().encode('Mexboard'))).toBe('TWV4Ym9hcmQ=');
	});

	it('encodes files larger than one chunk', () => {
		const bytes = new Uint8Array(100_000).map((_, index) => index % 256);
		expect(atob(toBase64(bytes)).length).toBe(bytes.length);
	});
});
