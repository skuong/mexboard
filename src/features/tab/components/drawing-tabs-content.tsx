import { FilePlus2, LayoutTemplate } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { TabsContent } from '@/components/ui/tabs';
import { SavedDrawingsList } from '@/features/saved-drawings/components/saved-drawings-list';
import {
	useOpenDrawing,
	useOpenTemplates,
} from '@/features/saved-drawings/hooks/use-drawing-actions';
import { DrawingListToggle } from '@/features/shared-decks/components/drawing-list-toggle';
import { ReceivedDecksList } from '@/features/shared-decks/components/received-decks-list';
import { useDrawingListViewStore } from '@/features/shared-decks/stores/drawing-list-view-store';
import { DrawingSearchBox } from '@/features/tab/components/drawing-search-box';

export function DrawingTabsContent() {
	const [searchQuery, setSearchQuery] = useState('');
	const listView = useDrawingListViewStore((state) => state.view);
	const { mutate: openDrawing, error: openDrawingError } = useOpenDrawing();
	const { mutate: openTemplates, error: openTemplatesError } = useOpenTemplates();
	const openError = openDrawingError ?? openTemplatesError;

	return (
		<TabsContent value="draw" className="flex min-h-0 flex-col overflow-hidden data-hidden:hidden">
			<header className="flex items-center gap-2 px-4 pb-2 pt-1">
				<DrawingSearchBox searchQuery={searchQuery} onSearchQueryChange={setSearchQuery} />
				<Button
					size="icon"
					variant="outline"
					aria-label="New drawing from a template"
					title="New drawing from a template"
					onClick={() => openTemplates()}
				>
					<LayoutTemplate />
				</Button>
				<Button
					size="icon"
					aria-label="New drawing"
					title="New drawing"
					onClick={() => openDrawing(null)}
				>
					<FilePlus2 />
				</Button>
			</header>
			<DrawingListToggle />
			<div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
				{openError && (
					<div className="mb-3 rounded bg-destructive px-3 py-2 text-sm text-destructive-foreground">
						Could not open the Draw window: {openError.message}
					</div>
				)}
				{listView === 'shared-with-me' ? (
					<ReceivedDecksList />
				) : (
					<SavedDrawingsList searchQuery={searchQuery} onOpen={openDrawing} />
				)}
			</div>
		</TabsContent>
	);
}
