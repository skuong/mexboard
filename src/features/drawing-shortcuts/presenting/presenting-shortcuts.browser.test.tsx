import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import type { PresentationRole } from '@/features/presentation/present/lib/presentation-windows';
import { khmerKeyDown, khmerKeyUp, pressKhmer } from '../testing/khmer-keys';
import { presenterTool, presentWithKeys, shared, slideNumber } from '../testing/present-with-keys';

const { keyboard } = userEvent;
const ROLES: PresentationRole[] = ['presenter', 'audience'];
const allSlides = () => page.getByRole('dialog', { name: 'All slides' });

describe('presenting with the left-hand keys', () => {
	it('moves through the slides', async () => {
		await presentWithKeys('presenter', 'leftHand');
		await expect.element(page.getByText('of 3')).toBeVisible();
		await keyboard('f');
		await expect.poll(slideNumber).toBe(2);
		await keyboard('s');
		await expect.poll(slideNumber).toBe(1);
	});

	it('picks the tools, clears the ink and pauses the timer', async () => {
		await presentWithKeys('presenter', 'leftHand');
		await keyboard('d');
		await expect.poll(presenterTool).toBe('pen');
		await keyboard('c');
		await expect.poll(presenterTool).toBe('zoom');
		await keyboard('w');
		await expect.poll(() => shared().laserOn).toBe(true);
		expect(presenterTool()).toBeNull();
		await keyboard('t');
		await expect.poll(() => shared().timer.pausedAt).not.toBeNull();
	});

	it('opens and closes all slides with the same key, and Esc only closes them', async () => {
		const { calls } = await presentWithKeys('presenter', 'leftHand');
		await keyboard('a');
		await expect.element(allSlides()).toBeVisible();
		await keyboard('a');
		await expect.element(allSlides()).not.toBeInTheDocument();
		await keyboard('a');
		await expect.element(allSlides()).toBeVisible();
		await keyboard('{Escape}');
		await expect.element(allSlides()).not.toBeInTheDocument();
		expect(calls).not.toContain('plugin:window|destroy');
	});

	it('shows the key map with the key under Esc', async () => {
		await presentWithKeys('presenter', 'leftHand');
		await keyboard('`');
		await expect.element(page.getByRole('button', { name: 'F: Next' })).toBeVisible();
	});
});

describe('presenting with the standard keys', () => {
	it.each(ROLES)('keeps the letters of the %s window', async (role) => {
		await presentWithKeys(role, 'standard');
		await keyboard('l');
		await expect.poll(() => shared().laserOn).toBe(true);
		await keyboard('b');
		await expect.poll(() => shared().blackout).toBe(true);
		await keyboard('f');
		expect(slideNumber()).toBe(1);
	});

	it('keeps the pen on D and all slides on G', async () => {
		await presentWithKeys('presenter', 'standard');
		await keyboard('d');
		await expect.poll(presenterTool).toBe('pen');
		await keyboard('g');
		await expect.element(allSlides()).toBeVisible();
	});
});

describe.each(['standard', 'leftHand'] as const)('presenting with any keys (%s)', (preset) => {
	it.each(ROLES)('always takes arrows, Space and slide numbers in the %s window', async (role) => {
		await presentWithKeys(role, preset);
		await keyboard('{ArrowRight}');
		await expect.poll(slideNumber).toBe(2);
		await keyboard('{ArrowLeft}');
		await expect.poll(slideNumber).toBe(1);
		await keyboard(' ');
		await expect.poll(slideNumber).toBe(2);
		await keyboard('3{Enter}');
		await expect.poll(slideNumber).toBe(3);
	});

	it('takes Space on the Khmer keyboard layout', async () => {
		await presentWithKeys('presenter', preset);
		const space = { types: '\u200b', code: 'Space' };
		await khmerKeyDown(space);
		await khmerKeyUp(space);
		await expect.poll(slideNumber).toBe(2);
		await pressKhmer({ types: 'ប', code: 'KeyB' });
		await expect.poll(() => shared().blackout).toBe(true);
	});
});
