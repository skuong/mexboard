import { createFileRoute, Outlet } from '@tanstack/react-router';
import { useEffect } from 'react';
import '@/main.css';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { initializeBetterAuth } from '@/features/auth/lib/initialize-better-auth';
import { ClipboardTab } from '@/features/clipboard/components/clipboard-tab';
import { useContextMenu } from '@/features/context-menu/hooks/use-context-menu';
import { useThisDeviceRegistration } from '@/features/devices/hooks/use-this-device-registration';
import { FileTransfersRoot } from '@/features/file-transfers/components/file-transfers-root';
import { useOpenSettingsShortcut } from '@/features/preferences/hooks/use-open-settings-shortcut';
import { useSettingsChangedByMxb } from '@/features/preferences/hooks/use-settings-changed-by-mxb';
import { LibraryCopyDialog } from '@/features/slide-library/components/library-copy-dialog';
import { useAutoConnectSync } from '@/features/sync/hooks/use-auto-connect-sync';
import { SyncEncryptionDialogs } from '@/features/sync-encryption/components/sync-encryption-dialogs';
import { DrawingTabsContent } from '@/features/tab/components/drawing-tabs-content';
import { EmojiTabsContent } from '@/features/tab/components/emoji-tabs-content';
import { GifTabsContent } from '@/features/tab/components/gif-tabs-content';
import { IconsTabsContent } from '@/features/tab/components/icons-tabs-content';
import { TabStrip } from '@/features/tab/components/tab-strip';
import { useTabs } from '@/features/tab/hooks/use-tabs';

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
	return (
		<div className="h-full relative">
			<Tabs
				value={activeTab}
				onValueChange={setActiveTab}
				className="h-full overflow-hidden bg-background text-foreground pt-3"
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

				<TabStrip tabs={shownTabs} />
			</Tabs>

			<Outlet />
			<SyncEncryptionDialogs />
			<LibraryCopyDialog />
			<FileTransfersRoot />
		</div>
	);
}
