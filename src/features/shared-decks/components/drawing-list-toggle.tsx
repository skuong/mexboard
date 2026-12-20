import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useReceivedDecks } from '../hooks/use-received-decks';
import { type DrawingListView, useDrawingListViewStore } from '../stores/drawing-list-view-store';

/** Switches the Drawing tab between this account's drawings and shared ones. */
export function DrawingListToggle() {
	const view = useDrawingListViewStore((state) => state.view);
	const setView = useDrawingListViewStore((state) => state.setView);
	const { data: received } = useReceivedDecks();
	const sharedLabel = received?.length ? `Shared with me · ${received.length}` : 'Shared with me';

	return (
		<ToggleGroup
			variant="outline"
			size="sm"
			value={[view]}
			onValueChange={(selected) => {
				const picked = selected[selected.length - 1];
				if (picked) setView(picked as DrawingListView);
			}}
			className="mx-4 mb-3 w-[calc(100%-2rem)]"
			aria-label="Which drawings to show"
		>
			<ToggleGroupItem value="mine" className="flex-1 cursor-pointer text-xs">
				Mine
			</ToggleGroupItem>
			<ToggleGroupItem value="shared-with-me" className="flex-1 cursor-pointer text-xs">
				{sharedLabel}
			</ToggleGroupItem>
		</ToggleGroup>
	);
}
