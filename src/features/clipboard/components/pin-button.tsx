import { cn } from 'cn';
import type { MouseEvent } from 'react';
import { ClipCardButton } from '@/features/clipboard/components/clip-card-button';
import { PinIcon } from '@/features/clipboard/components/pin-icon';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';
import { useToggleClipPin } from '@/features/clipboard/hooks/use-toggle-clip-pin';

export function PinButton({ isSelected }: { isSelected: boolean }) {
	const item = useClipboardItem();
	const toggleClipPin = useToggleClipPin();

	const togglePin = (event: MouseEvent) => {
		event.stopPropagation();
		void toggleClipPin(item.id);
	};

	return (
		<ClipCardButton
			label={item.is_favorite ? 'Unpin' : 'Pin'}
			isAlwaysShown={isSelected || item.is_favorite}
			onClick={togglePin}
		>
			<PinIcon className={cn('size-4', item.is_favorite && 'fill-current')} />
		</ClipCardButton>
	);
}
