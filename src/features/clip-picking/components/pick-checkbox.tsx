import { Checkbox } from '@/components/ui/checkbox';
import { togglePick } from '@/features/clip-picking/lib/pick-clips';
import { usePickedClipsStore } from '@/features/clip-picking/stores/picked-clips-store';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';

export function PickCheckbox() {
	const item = useClipboardItem();
	const position = usePickedClipsStore((state) => state.pickedIds.indexOf(item.id) + 1);

	return (
		// biome-ignore lint/a11y: only keeps the checkbox's own press from reaching the card as well
		<span className="pointer-events-none" onClick={(event) => event.stopPropagation()}>
			<Checkbox
				aria-label="Select"
				tabIndex={-1}
				checked={position > 0}
				onCheckedChange={() => togglePick(item.id)}
				className="size-5 not-data-checked:border-foreground/30"
			>
				<span className="text-xs font-semibold tabular-nums">{position}</span>
			</Checkbox>
		</span>
	);
}
