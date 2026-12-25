import { SquareCheck } from 'lucide-react';
import type { MouseEvent } from 'react';
import { togglePick } from '@/features/clip-picking/lib/pick-clips';
import { ClipCardButton } from '@/features/clipboard/components/clip-card-button';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';

/** Starts picking clips with this one. Shows while the pointer is over the card. */
export function PickButton() {
	const item = useClipboardItem();

	const startPicking = (event: MouseEvent) => {
		event.stopPropagation();
		togglePick(item.id);
	};

	return (
		<ClipCardButton label="Select" isAlwaysShown={false} onClick={startPicking}>
			<SquareCheck className="size-4" />
		</ClipCardButton>
	);
}
