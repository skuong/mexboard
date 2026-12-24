import { useQueryClient } from '@tanstack/react-query';
import { memo, useEffect, useRef } from 'react';
import { commands } from '@/bindings';
import { Card, CardContent } from '@/components/ui/card';
import {
	ContextMenu,
	ContextMenuContent,
	ContextMenuGroup,
	ContextMenuItem,
	ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { PreviewButton } from '@/features/clip-preview/components/preview-button';
import { usePreviewPaneStore } from '@/features/clip-preview/stores/preview-pane-store';
import { ClipboardItemContent } from '@/features/clipboard/components/clipboard-item-content';
import { QuickPasteKey } from '@/features/clipboard/components/quick-paste-key';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import { CopiedFilesMenuItems } from '@/features/file-transfers/components/copied-files-menu-items';

export const ClipboardItemCard = memo(function ClipboardItem() {
	const queryClient = useQueryClient();

	const cardRef = useRef<HTMLDivElement>(null);
	const item = useClipboardItem();
	const isSelected = useSelectedClipboardItemStore((state) => state.selectedId === item.id);

	useEffect(() => {
		if (isSelected) cardRef.current?.scrollIntoView({ block: 'nearest' });
	}, [isSelected]);

	return (
		<ContextMenu>
			<ContextMenuTrigger
				render={
					<Card
						ref={cardRef}
						data-selected={isSelected || undefined}
						className="group py-2 ring-accent/80 data-selected:bg-muted data-selected:ring-2 data-selected:ring-foreground/25"
						onClick={async () => {
							await commands.pasteClipboardToOtherApp(item.id);
						}}
					/>
				}
			>
				<CardContent className="relative px-2 select-none group-data-selected:pr-10">
					<ClipboardItemContent />
					<PreviewButton isSelected={isSelected} />
					<QuickPasteKey />
				</CardContent>
			</ContextMenuTrigger>

			<ContextMenuContent>
				<ContextMenuGroup>
					<ContextMenuItem
						onClick={() => {
							useSelectedClipboardItemStore.getState().select(item.id);
							void usePreviewPaneStore.getState().open();
						}}
						className="cursor-pointer"
					>
						Preview
					</ContextMenuItem>

					<ContextMenuItem
						onClick={async () => {
							const { status } = await commands.writeClipboardItemToSystemClipboard(item.id);
							if (status === 'ok') {
								queryClient.invalidateQueries({ queryKey: [QUERY_KEY.CLIPBOARDS] });
							}
						}}
						className="cursor-pointer"
					>
						Copy
					</ContextMenuItem>

					<ContextMenuItem
						onClick={async () => {
							const { status } = await commands.deleteClipboardItem(item.id);
							if (status === 'ok') {
								queryClient.invalidateQueries({ queryKey: [QUERY_KEY.CLIPBOARDS] });
							}
						}}
						className="cursor-pointer"
					>
						Delete
					</ContextMenuItem>
				</ContextMenuGroup>
				<CopiedFilesMenuItems />
			</ContextMenuContent>
		</ContextMenu>
	);
});
