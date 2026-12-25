import type {} from '@vitest/browser-playwright';
import { cdp } from 'vitest/browser';

type KhmerKey = { types: string; code: string };

/** A key as the Khmer keyboard layout sends it: a Khmer character, in the key's place. */
export const khmerKeyDown = ({ types, code }: KhmerKey) =>
	cdp().send('Input.dispatchKeyEvent', { type: 'keyDown', key: types, code, text: types });
export const khmerKeyUp = ({ types, code }: KhmerKey) =>
	cdp().send('Input.dispatchKeyEvent', { type: 'keyUp', key: types, code });

export async function pressKhmer(key: KhmerKey) {
	await khmerKeyDown(key);
	await khmerKeyUp(key);
}
