import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import '@/main.css';
import { useAuthBearerTokenStore } from '@/features/auth/stores/auth-bearer-token-store';
import type { DeckSlide } from '@/features/presentation/model/deck';
import { DEFAULT_SLIDE_SETTINGS } from '@/features/presentation/model/slide-settings';
import { installFakeTauri } from '@/test/browser/fake-tauri';
import { fetchPublicProfile } from '../../lib/slide-library-api';
import { EMPTY_PUBLISH_FORM, usePublishDialogStore } from '../../stores/publish-dialog-store';
import { PublishDialog } from './publish-dialog';

vi.mock('../../lib/slide-library-api', () => ({ fetchPublicProfile: vi.fn() }));

const SMALLEST_DRAW_WINDOW = { width: 1200, height: 640 } as const;
const OUTLINE_WIDTH = 4;

const makeSlide = (index: number): DeckSlide => ({
	frameId: `slide-${index}`,
	name: `Slide ${index + 1}`,
	rect: { x: index * 1100, y: 0, width: 960, height: 540 },
	settings: DEFAULT_SLIDE_SETTINGS,
	clicks: [],
	elementIds: [],
});

async function openPublishDialog(slideCount: number) {
	const scene = {
		title: 'Talk',
		elements: [],
		files: {},
		theme: 'dark',
		viewBackgroundColor: '#ffffff',
		slides: Array.from({ length: slideCount }, (_, index) => makeSlide(index)),
	} as const;
	const form = { ...EMPTY_PUBLISH_FORM, title: 'Talk' };
	usePublishDialogStore.getState().openDialog('talk.excalidraw', scene, form);
	await render(
		<QueryClientProvider client={new QueryClient()}>
			<PublishDialog />
		</QueryClientProvider>,
	);
}

const button = (name: string) => page.getByRole('button', { name, exact: true });
const dialogHeight = () => page.getByRole('dialog').element().clientHeight;

describe('the publish window in the smallest Draw window', () => {
	beforeEach(async () => {
		await page.viewport(SMALLEST_DRAW_WINDOW.width, SMALLEST_DRAW_WINDOW.height);
		installFakeTauri();
		useAuthBearerTokenStore.setState({ token: 'session-token' });
		vi.mocked(fetchPublicProfile).mockResolvedValue({ handle: 'sok', displayName: 'Sok' });
	});

	it('keeps its size and its buttons in view on every step', async () => {
		await openPublishDialog(60);
		await expect.element(button('Next')).toBeInViewport({ ratio: 1 });
		const detailsHeight = dialogHeight();

		await button('Next').click();
		await expect.element(button('Back')).toBeInViewport({ ratio: 1 });
		expect(dialogHeight()).toBe(detailsHeight);

		await button('Next').click();
		await expect.element(button('Publish')).toBeInViewport({ ratio: 1 });
		expect(dialogHeight()).toBe(detailsHeight);
	});

	it('shows the whole outline around the chosen cover', async () => {
		await openPublishDialog(11);
		const chosenCover = button('Use slide 1 as the cover').element();
		const thumbnailList = chosenCover.parentElement;
		if (!thumbnailList) throw new Error('The thumbnails are missing');

		const cover = chosenCover.getBoundingClientRect();
		const visibleArea = thumbnailList.getBoundingClientRect();
		expect(cover.left - OUTLINE_WIDTH).toBeGreaterThanOrEqual(visibleArea.left);
		expect(cover.top - OUTLINE_WIDTH).toBeGreaterThanOrEqual(visibleArea.top);
	});
});
