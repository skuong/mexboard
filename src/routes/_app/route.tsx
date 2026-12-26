import { createFileRoute, Outlet } from '@tanstack/react-router';
import { useEffect } from 'react';
import '@/main.css';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { initializeBetterAuth } from '@/features/auth/lib/initialize-better-auth';
import { ClipPreviewPane } from '@/features/clip-preview/components/clip-preview-pane';
import { useClosePreviewWhenAway } from '@/features/clip-preview/hooks/use-close-preview-when-away';
import { usePreviewLayout } from '@/features/clip-preview/hooks/use-preview-layout';
import { usePreviewPaneStore } from '@/features/clip-preview/stores/preview-pane-store';
import { ClipboardTab } from '@/features/clipboard/components/clipboard-tab';
import { useContextMenu } from '@/features/context-menu/hooks/use-context-menu';
import { RemovedFromAccountDialog } from '@/features/devices/components/removed-from-account-dialog';
import { useThisDeviceRegistration } from '@/features/devices/hooks/use-this-device-registration';
import { FileTransfersRoot } from '@/features/file-transfers/components/file-transfers-root';
import { FirstRunOverlay } from '@/features/first-run/components/first-run-overlay';
import { useOpenSettingsShortcut } from '@/features/preferences/hooks/use-open-settings-shortcut';
import { useSettingsChangedByMxb } from '@/features/preferences/hooks/use-settings-changed-by-mxb';
import { SharedDecksInBackground } from '@/features/shared-decks/components/shared-decks-in-background';
import { useSharedDeckLinks } from '@/features/shared-decks/hooks/use-shared-deck-links';
import { LibraryCopyDialog } from '@/features/slide-library/components/library-copy-dialog';
import { useAutoConnectSync } from '@/features/sync/hooks/use-auto-connect-sync';
import { SyncEncryptionDialogs } from '@/features/sync-encryption/components/sync-encryption-dialogs';
import { BottomBar } from '@/features/tab/components/bottom-bar';
import { DrawingTabsContent } from '@/features/tab/components/drawing-tabs-content';
import { EmojiTabsContent } from '@/features/tab/components/emoji-tabs-content';
import { GifTabsContent } from '@/features/tab/components/gif-tabs-content';
import { IconsTabsContent } from '@/features/tab/components/icons-tabs-content';
import { useTabs } from '@/features/tab/hooks/use-tabs';
import { cn } from '@/utils/cn';

export const Route = createFileRoute('/_app')({
	component: RouteComponent,
});

function RouteComponent() {
	const { shownTabs, activeTab, setActiveTab } = useTabs();

	useEffect(() => {
		return initializeBetterAuth();
	}, []);

	useContextMenu();
	useAutoConnectSync();
	useThisDeviceRegistration();
	useSettingsChangedByMxb();
	useOpenSettingsShortcut();
	useClosePreviewWhenAway(activeTab);
	useSharedDeckLinks(setActiveTab);
	const isPreviewOpen = usePreviewPaneStore((state) => state.isOpen);
	const previewLayout = usePreviewLayout();
	const isPreviewBesideList = isPreviewOpen && previewLayout === 'beside';

	return (
		<div className="h-full relative flex">
			<Tabs
				value={activeTab}
				onValueChange={setActiveTab}
				className={cn(
					'h-full min-w-0 flex-1 overflow-hidden bg-background text-foreground pt-3',
					isPreviewBesideList && 'w-[400px] flex-none',
				)}
			>
				<TabsContent
					value="clipboard"
					keepMounted
					className="flex flex-col overflow-hidden min-h-0 data-hidden:hidden"
				>
					<ClipboardTab />
				</TabsContent>

				<DrawingTabsContent />

				<EmojiTabsContent />

				<IconsTabsContent />

				<GifTabsContent />

				<BottomBar tabs={shownTabs} activeTab={activeTab} />
			</Tabs>

			<ClipPreviewPane />
			<Outlet />
			<SyncEncryptionDialogs />
			<RemovedFromAccountDialog />
			<LibraryCopyDialog />
			<SharedDecksInBackground />
			<FileTransfersRoot />
			<FirstRunOverlay />
		</div>
	);
}
