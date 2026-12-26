import { useState } from 'react';
import { ListMessage } from '@/components/list-message';
import { useSavedDrawings } from '../hooks/use-saved-drawings';
import { DeleteDrawingDialog } from './delete-drawing-dialog';
import { DrawingCard } from './drawing-card';
import { NoDrawings } from './no-drawings';
import { RenameDrawingDialog } from './rename-drawing-dialog';

type SavedDrawingsListProps = {
	searchQuery: string;
	/** Opens the drawing, or a new one for `null`. */
	onOpen: (fileName: string | null) => void;
};

/** The Drawing tab's Mine list. */
export function SavedDrawingsList({ searchQuery, onOpen }: SavedDrawingsListProps) {
	const { data: drawings = [], error, isLoading } = useSavedDrawings();
	const [openDialog, setOpenDialog] = useState<'rename' | 'delete' | null>(null);
	const [chosenFileName, setChosenFileName] = useState('');

	if (error)
		return <ListMessage tone="error">Could not load drawings: {error.message}</ListMessage>;
	if (isLoading) return <ListMessage>Loading drawings…</ListMessage>;

	const query = searchQuery.trim().toLocaleLowerCase();
	const listedDrawings = drawings.filter(({ fileName }) =>
		fileName.toLocaleLowerCase().includes(query),
	);
	const showDialog = (dialog: 'rename' | 'delete', fileName: string) => {
		setChosenFileName(fileName);
		setOpenDialog(dialog);
	};
	const closeDialog = () => setOpenDialog(null);

	return (
		<>
			{listedDrawings.length === 0 ? (
				<NoDrawings isSearching={query !== ''} onCreate={() => onOpen(null)} />
			) : (
				<ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
					{listedDrawings.map((drawing) => (
						<DrawingCard
							key={drawing.fileName}
							drawing={drawing}
							onOpen={() => onOpen(drawing.fileName)}
							onRename={() => showDialog('rename', drawing.fileName)}
							onDelete={() => showDialog('delete', drawing.fileName)}
						/>
					))}
				</ul>
			)}
			<RenameDrawingDialog
				isOpen={openDialog === 'rename'}
				fileName={chosenFileName}
				onClose={closeDialog}
			/>
			<DeleteDrawingDialog
				isOpen={openDialog === 'delete'}
				fileName={chosenFileName}
				onClose={closeDialog}
			/>
		</>
	);
}
