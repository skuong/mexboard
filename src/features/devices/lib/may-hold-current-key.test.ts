import { describe, expect, it } from 'vitest';
import { mayHoldCurrentKey } from './may-hold-current-key';

describe('mayHoldCurrentKey', () => {
	it.each([
		'current',
		'unknown',
	] as const)('is true for a device whose key is %s', (syncKeyState) => {
		expect(mayHoldCurrentKey({ syncKeyState }, 'on')).toBe(true);
	});

	it.each(['old', 'none'] as const)('is false for a device whose key is %s', (syncKeyState) => {
		expect(mayHoldCurrentKey({ syncKeyState }, 'on')).toBe(false);
	});

	it('still counts while this computer waits for the key itself', () => {
		expect(mayHoldCurrentKey({ syncKeyState: 'current' }, 'needs-approval')).toBe(true);
	});

	it.each([
		'off',
		'turned-off-elsewhere',
		'unknown',
	] as const)('is false while encryption is %s', (encryptionState) => {
		expect(mayHoldCurrentKey({ syncKeyState: 'current' }, encryptionState)).toBe(false);
	});
});
