import type {} from '@vitest/browser-playwright';
import { cdp } from 'vitest/browser';

type KhmerKey = { types: string; code: string };

export const khmerKeyDown = ({ types, code }: KhmerKey) =>
	cdp().send('Input.dispatchKeyEvent', { type: 'keyDown', key: types, code, text: types });
export const khmerKeyUp = ({ types, code }: KhmerKey) =>
	cdp().send('Input.dispatchKeyEvent', { type: 'keyUp', key: types, code });

export async function pressKhmer(key: KhmerKey) {
	await khmerKeyDown(key);
	await khmerKeyUp(key);
}
