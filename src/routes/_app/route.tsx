import { createFileRoute, Outlet } from '@tanstack/react-router';
import { useEffect } from 'react';
import '@/main.css';
import { Copy, ImagePlay, LineSquiggle, PlayingCardsFan, Plus, Shapes, Smile } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { initializeBetterAuth } from '@/features/auth/lib/initialize-better-auth';
import { ClipboardTab } from '@/features/clipboard/components/clipboard-tab';
import { useContextMenu } from '@/features/context-menu/hooks/use-context-menu';
import { useThisDeviceRegistration } from '@/features/devices/hooks/use-this-device-registration';
import { useAutoConnectSync } from '@/features/sync/hooks/use-auto-connect-sync';
import { SyncEncryptionDialogs } from '@/features/sync-encryption/components/sync-encryption-dialogs';
import { AddOnTabsContent } from '@/features/tab/components/add-on-tabs-content';
import { DrawingTabsContent } from '@/features/tab/components/drawing-tabs-content';
import { EmojiTabsContent } from '@/features/tab/components/emoji-tabs-content';
import { GifTabsContent } from '@/features/tab/components/gif-tabs-content';
import { IconsTabsContent } from '@/features/tab/components/icons-tabs-content';
import { useTabs } from '@/features/tab/hooks/use-tabs';

export const Route = createFileRoute('/_app')({
	component: RouteComponent,
});

function RouteComponent() {
	const { tabs, activeTab, setActiveTab } = useTabs();

	useEffect(() => {
		return initializeBetterAuth();
	}, []);

	useContextMenu();
	useAutoConnectSync();
	useThisDeviceRegistration();
	return (
		<div className="h-full relative">
			<Tabs
				value={activeTab}
				onValueChange={(tab) => setActiveTab(tab)}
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

				<AddOnTabsContent />

				<div data-tauri-drag-region className="flex items-center gap-2 px-3 pb-3 select-none">
					<TabsList className="bg-transparent">
						{tabs.map((tab) => (
							<TabsTrigger key={tab.value} value={tab.value} className="cursor-pointer">
								{tab.icon === 'copy' ? (
									<Copy />
								) : tab.icon === 'draw' ? (
									<LineSquiggle />
								) : tab.icon === 'emoji' ? (
									<Smile />
								) : tab.icon === 'icons' ? (
									<Shapes />
								) : tab.icon === 'gif' ? (
									<ImagePlay />
								) : (
									<PlayingCardsFan />
								)}
							</TabsTrigger>
						))}

						<TabsTrigger key="add-more-tab" value="add-more-tab" className="cursor-pointer">
							<Plus className="text-muted-foreground" />
						</TabsTrigger>
					</TabsList>
				</div>
			</Tabs>

			<Outlet />
			<SyncEncryptionDialogs />
		</div>
	);
}
