import { memo, useEffect, useRef } from 'react';
import { commands } from '@/bindings';
import { Card, CardContent } from '@/components/ui/card';
import { ContextMenu, ContextMenuTrigger } from '@/components/ui/context-menu';
import { PreviewButton } from '@/features/clip-preview/components/preview-button';
import { ClipboardItemContent } from '@/features/clipboard/components/clipboard-item-content';
import { ClipboardItemMenu } from '@/features/clipboard/components/clipboard-item-menu';
import { PinButton } from '@/features/clipboard/components/pin-button';
import { QuickPasteKey } from '@/features/clipboard/components/quick-paste-key';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import { cn } from '@/utils/cn';

/** One clip in the list. Pressing it pastes, and a right click opens its menu. */
export const ClipboardItemCard = memo(function ClipboardItemCard() {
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
						className="group relative py-2 ring-accent/80 data-selected:bg-muted data-selected:ring-2 data-selected:ring-foreground/25"
						onClick={() => void commands.pasteClipboardToOtherApp(item.id)}
					/>
				}
			>
				<CardContent
					className={cn('px-2 select-none', item.is_favorite && 'pr-10', isSelected && 'pr-18')}
				>
					<ClipboardItemContent />
					<div className="absolute top-1.5 right-1.5 flex gap-1">
						<PreviewButton isSelected={isSelected} />
						<PinButton isSelected={isSelected} />
					</div>
					<QuickPasteKey />
				</CardContent>
			</ContextMenuTrigger>
			<ClipboardItemMenu />
		</ContextMenu>
	);
});
