import { Toggle } from '@/components/ui/toggle';
import { PinIcon } from '@/features/clipboard/components/pin-icon';
import { usePinnedFilterStore } from '@/features/clipboard/stores/pinned-filter-store';

/** The pin in the search box: shows only the pinned clips, and searches only those. */
export function PinnedFilterToggle() {
	const { isPinnedOnly, setPinnedOnly } = usePinnedFilterStore();

	return (
		<Toggle
			size="sm"
			aria-label="Show only pinned clips"
			title="Show only pinned clips"
			pressed={isPinnedOnly}
			onPressedChange={setPinnedOnly}
			className="px-2 text-muted-foreground aria-pressed:text-foreground"
		>
			<PinIcon className={isPinnedOnly ? 'fill-current' : undefined} />
		</Toggle>
	);
}
