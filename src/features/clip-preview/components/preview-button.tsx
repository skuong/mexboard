import { Eye } from 'lucide-react';
import type { MouseEvent } from 'react';
import { usePreviewPaneStore } from '@/features/clip-preview/stores/preview-pane-store';
import { ClipCardButton } from '@/features/clipboard/components/clip-card-button';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';

/** The eye on a clip card: shows that clip in the preview pane. Pressing it never pastes. */
export function PreviewButton({ isSelected }: { isSelected: boolean }) {
	const item = useClipboardItem();

	const showPreview = (event: MouseEvent) => {
		event.stopPropagation();
		useSelectedClipboardItemStore.getState().select(item.id);
		void usePreviewPaneStore.getState().open();
	};

	return (
		<ClipCardButton
			label="Preview"
			isAlwaysShown={isSelected}
			onClick={showPreview}
			className={isSelected ? 'border-foreground bg-foreground text-background' : undefined}
		>
			<Eye className="size-4" />
		</ClipCardButton>
	);
}
