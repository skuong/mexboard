import { type MouseEvent, memo, useEffect, useRef } from 'react';
import { commands } from '@/bindings';
import { Card, CardContent } from '@/components/ui/card';
import { ContextMenu, ContextMenuTrigger } from '@/components/ui/context-menu';
import { PickCheckbox } from '@/features/clip-picking/components/pick-checkbox';
import { pickUpTo, togglePick } from '@/features/clip-picking/lib/pick-clips';
import { useIsPickingClips } from '@/features/clip-picking/stores/picked-clips-store';
import { ClipCardActions } from '@/features/clipboard/components/clip-card-actions';
import { ClipboardItemContent } from '@/features/clipboard/components/clipboard-item-content';
import { ClipboardItemMenu } from '@/features/clipboard/components/clipboard-item-menu';
import { QuickPasteKey } from '@/features/clipboard/components/quick-paste-key';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import { cn } from '@/utils/cn';

/**
 * One clip in the list. Pressing it pastes, or picks it while clips are being
 * picked. Ctrl or Cmd starts picking, and Shift picks everything in between.
 */
export const ClipboardItemCard = memo(function ClipboardItemCard() {
	const cardRef = useRef<HTMLDivElement>(null);
	const item = useClipboardItem();
	const isSelected = useSelectedClipboardItemStore((state) => state.selectedId === item.id);
	const isPicking = useIsPickingClips();

	useEffect(() => {
		if (isSelected) cardRef.current?.scrollIntoView({ block: 'nearest' });
	}, [isSelected]);

	const pasteOrPick = (event: MouseEvent) => {
		if (isPicking && event.shiftKey) pickUpTo(item.id);
		else if (isPicking || event.ctrlKey || event.metaKey) togglePick(item.id);
		else void commands.pasteClipboardToOtherApp(item.id);
	};

	return (
		<ContextMenu>
			<ContextMenuTrigger
				render={
					<Card
						ref={cardRef}
						data-selected={isSelected || undefined}
						className="group relative py-2 ring-accent/80 data-selected:bg-muted data-selected:ring-2 data-selected:ring-foreground/25"
						onClick={pasteOrPick}
					/>
				}
			>
				<CardContent
					className={cn(
						'flex gap-2.5 px-2 select-none',
						!isPicking && item.is_favorite && 'pr-10',
						!isPicking && isSelected && 'pr-18',
					)}
				>
					{isPicking && <PickCheckbox />}
					<div className="min-w-0 flex-1">
						<ClipboardItemContent />
					</div>
					{!isPicking && <ClipCardActions isSelected={isSelected} />}
					<QuickPasteKey />
				</CardContent>
			</ContextMenuTrigger>
			<ClipboardItemMenu />
		</ContextMenu>
	);
});
