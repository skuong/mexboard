import { Eye } from 'lucide-react';
import type { MouseEvent } from 'react';
import { usePreviewPaneStore } from '@/features/clip-preview/stores/preview-pane-store';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import { cn } from '@/utils/cn';

/**
 * The eye on a clip card: shows that clip in the preview pane. It shows on
 * hover and on the selected card, and pressing it never pastes.
 */
export function PreviewButton({ isSelected }: { isSelected: boolean }) {
	const item = useClipboardItem();

	const showPreview = (event: MouseEvent) => {
		event.stopPropagation();
		useSelectedClipboardItemStore.getState().select(item.id);
		void usePreviewPaneStore.getState().open();
	};

	return (
		<button
			type="button"
			aria-label="Preview"
			title="Preview"
			onClick={showPreview}
			className={cn(
				'absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-lg border bg-card text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100',
				isSelected && 'border-foreground bg-foreground text-background opacity-100',
			)}
		>
			<Eye className="size-4" />
		</button>
	);
}
