import { PickButton } from '@/features/clip-picking/components/pick-button';
import { PreviewButton } from '@/features/clip-preview/components/preview-button';
import { PinButton } from '@/features/clipboard/components/pin-button';

/** The buttons in the corner of a clip card. */
export function ClipCardActions({ isSelected }: { isSelected: boolean }) {
	return (
		<div className="absolute top-1.5 right-1.5 flex gap-1">
			<PickButton />
			<PreviewButton isSelected={isSelected} />
			<PinButton isSelected={isSelected} />
		</div>
	);
}
