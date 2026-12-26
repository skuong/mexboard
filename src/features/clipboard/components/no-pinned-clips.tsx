import { Button } from '@/components/ui/button';
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from '@/components/ui/empty';
import { PinIcon } from '@/features/clipboard/components/pin-icon';
import { usePinnedFilterStore } from '@/features/clipboard/stores/pinned-filter-store';

export function NoPinnedClips() {
	const setPinnedOnly = usePinnedFilterStore((state) => state.setPinnedOnly);

	return (
		<Empty>
			<EmptyHeader>
				<EmptyMedia variant="icon">
					<PinIcon />
				</EmptyMedia>

				<EmptyTitle>No Pinned Clips</EmptyTitle>

				<EmptyDescription>
					Pin a clip you paste often, and it stays here when you clear your history.
				</EmptyDescription>
			</EmptyHeader>

			<EmptyContent>
				<Button variant="outline" size="sm" onClick={() => setPinnedOnly(false)}>
					Show all clips
				</Button>
			</EmptyContent>
		</Empty>
	);
}
