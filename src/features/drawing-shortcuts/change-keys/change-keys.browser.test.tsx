import { beforeEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { press } from '@/test/browser/draw-window';
import { useShortcutViewStore } from '../settings/shortcut-view-store';
import { activeTool, openWithKeys } from '../testing/draw-with-keys';

const { keyboard } = userEvent;
const dialog = () => page.getByRole('dialog', { name: 'Drawing and presenting keys' });
/** The command's row. Drawing comes first when presenting has one with the same name. */
const row = (label: string) => dialog().getByRole('listitem', { name: label, exact: true }).first();
const rowText = (label: string) => row(label).element().textContent;
const button = (name: string | RegExp) => dialog().getByRole('button', { name });

async function openChangeKeys() {
	const opened = await openWithKeys({ preset: 'leftHand', showsKeyMap: true });
	await press(page.getByRole('button', { name: 'Change keys' }));
	await expect.element(dialog()).toBeVisible();
	return opened;
}

/** Records a new key for the command, as someone pressing its key button does. */
async function record(label: string, key: string) {
	await press(row(label).getByRole('button', { name: `Change the key for ${label}` }));
	await keyboard(key);
}

describe('changing the drawing keys', () => {
	beforeEach(() => {
		useShortcutViewStore.setState(useShortcutViewStore.getInitialState(), true);
	});

	it('gives a command a free key, which works at once', async () => {
		await openChangeKeys();
		await record('Draw', '4');
		await expect.poll(() => rowText('Draw')).toMatch(/4/);
		await press(button('Close'));
		await expect.element(dialog()).not.toBeInTheDocument();
		await keyboard('e');
		await expect.poll(activeTool).toBe('eraser');
		await keyboard('4');
		await expect.poll(activeTool).toBe('freedraw');
		await keyboard('ed');
		expect(activeTool()).toBe('eraser');
	});

	it('swaps two commands that want one key', async () => {
		await openChangeKeys();
		await record('Laser pointer', 'e');
		await expect.poll(() => rowText('Laser pointer')).toMatch(/E is already Eraser/);
		await press(button(/^Swap/));
		await expect.element(row('Eraser').getByText('W', { exact: true })).toBeVisible();
	});

	it('takes a key from another command, and gives it back with a question', async () => {
		await openChangeKeys();
		await record('Laser pointer', 'e');
		await press(button(/^Take it/));
		await expect.poll(() => rowText('Eraser')).toMatch(/Add a key/);
		await press(button('Put back the key for Eraser'));
		await expect.poll(() => rowText('Eraser')).toMatch(/E is already Laser pointer/);
	});

	it('records a key pressed while Space is held', async () => {
		await openChangeKeys();
		await record('Duplicate', '{ >}b{/ }');
		await expect.poll(() => rowText('Duplicate')).toMatch(/SpaceB/);
	});

	it('keeps Ctrl+S for saving, and Escape cancels without closing', async () => {
		await openChangeKeys();
		await record('Undo', '{Control>}s{/Control}');
		await expect.poll(() => rowText('Undo')).toMatch(/That key is always Save\./);
		await keyboard('{Escape}');
		await expect.poll(() => rowText('Undo')).toMatch(/^UndoZ$/);
		await expect.element(dialog()).toBeVisible();
	});

	it('finds commands by name and by key', async () => {
		await openChangeKeys();
		await userEvent.fill(dialog().getByRole('textbox', { name: 'Search commands' }), 'zoom');
		await expect.element(row('Zoom in')).toBeVisible();
		await expect.element(row('Draw')).not.toBeInTheDocument();
		await press(button('Find by key'));
		await keyboard('s');
		await expect.element(row('Select')).toBeVisible();
		await expect.element(row('Previous slide')).toBeVisible();
		await expect.element(row('Zoom in')).not.toBeInTheDocument();
	});

	it('goes back to the standard keys, which remember their own changes', async () => {
		await openChangeKeys();
		await record('Draw', '4');
		await press(dialog().getByText('Standard', { exact: true }));
		await expect.element(row('Draw').getByText('P', { exact: true })).toBeVisible();
		await press(dialog().getByText('Left hand', { exact: true }));
		await expect.element(row('Draw').getByText('4', { exact: true })).toBeVisible();
		await press(button('Reset to Left hand'));
		await expect.element(row('Draw').getByText('D', { exact: true })).toBeVisible();
	});
});
