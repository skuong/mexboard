import { QueryClientProvider } from '@tanstack/react-query';
import {
	createMemoryHistory,
	createRootRoute,
	createRouter,
	RouterProvider,
} from '@tanstack/react-router';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import '@/main.css';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { usePickedClipsStore } from '@/features/clip-picking/stores/picked-clips-store';
import { ClipboardTab } from '@/features/clipboard/components/clipboard-tab';
import { useClipboardSearchQueryStore } from '@/features/clipboard/stores/clipboard-search-query-store';
import { usePinnedFilterStore } from '@/features/clipboard/stores/pinned-filter-store';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import { BottomBar } from '@/features/tab/components/bottom-bar';
import { createQueryClient } from '@/lib/query-client';
import {
	type FakeClip,
	installFakeClipboardHistory,
	type PageArgs,
} from './fake-clipboard-history';

const MAIN_WINDOW = { width: 400, height: 600 } as const;

/** Opens the clipboard tab over these saved clips, listed newest first. */
export async function openClipboardTab(
	clips: FakeClip[],
	beforeRead?: (request: PageArgs) => Promise<void>,
) {
	await page.viewport(MAIN_WINDOW.width, MAIN_WINDOW.height);
	useClipboardSearchQueryStore.setState(useClipboardSearchQueryStore.getInitialState(), true);
	usePinnedFilterStore.setState(usePinnedFilterStore.getInitialState(), true);
	useSelectedClipboardItemStore.setState(useSelectedClipboardItemStore.getInitialState(), true);
	usePickedClipsStore.setState(usePickedClipsStore.getInitialState(), true);
	const history = installFakeClipboardHistory(clips, beforeRead);
	const router = createRouter({
		routeTree: createRootRoute({ component: ClipboardWindow }),
		history: createMemoryHistory({ initialEntries: ['/'] }),
	});
	await render(
		<QueryClientProvider client={createQueryClient()}>
			<RouterProvider router={router} />
		</QueryClientProvider>,
	);
	return history;
}

function ClipboardWindow() {
	return (
		<Tabs value="clipboard" className="h-screen bg-background pt-3 text-foreground">
			<TabsContent value="clipboard" className="flex min-h-0 flex-col overflow-hidden">
				<ClipboardTab />
			</TabsContent>
			<BottomBar tabs={['clipboard', 'emoji']} activeTab="clipboard" />
		</Tabs>
	);
}

/** The headings and clips in the list, top to bottom, as the user reads them. */
export function listedTexts() {
	return Array.from(document.querySelectorAll('ul h2, ul pre'), (element) => element.textContent);
}
