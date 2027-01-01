import { onlineManager, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, onTestFinished } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import '@/main.css';
import { Tabs } from '@/components/ui/tabs';
import { createQueryClient } from '@/lib/query-client';
import { installFakeTauri } from '@/test/browser/fake-tauri';
import { DrawingTabsContent } from './drawing-tabs-content';

const searchBox = () => page.getByRole('searchbox', { name: 'Search drawings' });
const nameBox = () => page.getByRole('textbox', { name: 'Drawing name' });
const dialog = () => page.getByRole('dialog');
const drawing = (name: string) => page.getByRole('listitem').filter({ hasText: name });

async function chooseFromMenu(drawingName: string, action: 'Rename' | 'Delete') {
	await page.getByRole('button', { name: `Actions for ${drawingName}` }).click();
	await page.getByRole('menuitem', { name: action }).click();
	await expect.element(dialog()).toBeVisible();
}

async function openDrawingTab() {
	const fakeTauri = installFakeTauri();
	fakeTauri.savedDrawings.set('Roadmap.excalidraw', '{}');
	fakeTauri.savedDrawings.set('Sketch.excalidraw', '{}');
	await render(
		<QueryClientProvider client={createQueryClient()}>
			<Tabs value="draw" className="h-screen">
				<DrawingTabsContent />
			</Tabs>
		</QueryClientProvider>,
	);
	return fakeTauri;
}

it('lists the saved drawings while offline', async () => {
	onlineManager.setOnline(false);
	onTestFinished(() => onlineManager.setOnline(true));
	await openDrawingTab();
	await expect.element(drawing('Roadmap')).toBeVisible();
});

describe('the Drawing tab', () => {
	let calls: string[];

	beforeEach(async () => {
		calls = (await openDrawingTab()).calls;
		await expect.element(drawing('Roadmap')).toBeVisible();
	});

	it('lists only the drawings that match the search', async () => {
		await searchBox().fill('ske');
		await expect.element(drawing('Sketch')).toBeVisible();
		await expect.element(drawing('Roadmap')).not.toBeInTheDocument();

		await searchBox().fill('nothing like this');
		await expect.element(page.getByText('No drawings match your search.')).toBeVisible();
	});

	it('opens a drawing', async () => {
		await page.getByText('Roadmap').click();
		await expect.poll(() => calls).toContain('open_draw_window');
	});

	it('opens the templates', async () => {
		await page.getByRole('button', { name: 'New drawing from a template' }).click();
		await expect.poll(() => calls).toContain('open_templates');
	});

	it('renames a drawing', async () => {
		await chooseFromMenu('Roadmap', 'Rename');
		await nameBox().fill('Plan');
		await userEvent.keyboard('{Enter}');

		await expect.element(drawing('Plan')).toBeVisible();
		await expect.element(drawing('Roadmap')).not.toBeInTheDocument();
		await expect.element(dialog()).not.toBeInTheDocument();
	});

	it('says why a name is refused, and forgets it the next time', async () => {
		await chooseFromMenu('Roadmap', 'Rename');
		await nameBox().fill('Sketch');
		await dialog().getByRole('button', { name: 'Rename' }).click();
		await expect.element(dialog().getByText('already exists', { exact: false })).toBeVisible();

		await dialog().getByRole('button', { name: 'Cancel' }).click();
		await expect.element(dialog()).not.toBeInTheDocument();
		await chooseFromMenu('Roadmap', 'Rename');
		await expect.element(nameBox()).toHaveValue('Roadmap');
		await expect
			.element(page.getByText('already exists', { exact: false }))
			.not.toBeInTheDocument();
	});

	it('deletes a drawing only after asking', async () => {
		await chooseFromMenu('Sketch', 'Delete');
		expect(calls).not.toContain('delete_drawing');

		await dialog().getByRole('button', { name: 'Delete' }).click();
		await expect.element(drawing('Sketch')).not.toBeInTheDocument();
		await expect.element(drawing('Roadmap')).toBeVisible();
	});
});
