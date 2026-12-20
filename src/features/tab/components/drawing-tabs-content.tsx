import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';
import { platform } from '@tauri-apps/plugin-os';
import { Ellipsis, FilePlus2, LineSquiggle, Pencil, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { commands, type DrawingFile } from '@/bindings';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { TabsContent } from '@/components/ui/tabs';
import { DrawingListToggle } from '@/features/shared-decks/components/drawing-list-toggle';
import { ReceivedDecksList } from '@/features/shared-decks/components/received-decks-list';
import { useDrawingListViewStore } from '@/features/shared-decks/stores/drawing-list-view-store';
import { cn } from '@/lib/utils';

const displayName = (fileName: string) => fileName.replace(/\.excalidraw$/i, '');

const errorMessage = (failure: unknown) =>
	failure instanceof Error ? failure.message : String(failure);

export function DrawingTabsContent() {
	const queryClient = useQueryClient();
	const [searchQuery, setSearchQuery] = useState('');
	const [openError, setOpenError] = useState<string | null>(null);
	const [renameTarget, setRenameTarget] = useState<string | null>(null);
	const [renameInput, setRenameInput] = useState('');
	const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
	const [actionError, setActionError] = useState<string | null>(null);
	const [actionPending, setActionPending] = useState(false);
	const listView = useDrawingListViewStore((state) => state.view);
	useEffect(() => {
		let unlisten: (() => void) | undefined;
		void getCurrentWebviewWindow()
			.listen('drawings::changed', () => {
				void queryClient.invalidateQueries({ queryKey: ['drawings'] });
			})
			.then((stop) => {
				unlisten = stop;
			});
		return () => unlisten?.();
	}, [queryClient]);
	const {
		data: drawings = [],
		error,
		isLoading,
	} = useQuery({
		queryKey: ['drawings'],
		queryFn: async () => {
			const result = await commands.listDrawings();
			if (result.status === 'error') throw new Error(result.error);
			return result.data;
		},
	});
	const filteredDrawings = useMemo(() => {
		const query = searchQuery.trim().toLocaleLowerCase();
		if (!query) return drawings;
		return drawings.filter((drawing) => drawing.fileName.toLocaleLowerCase().includes(query));
	}, [drawings, searchQuery]);

	const openDrawing = async (fileName: string | null) => {
		setOpenError(null);
		try {
			const result = await commands.openDrawWindow(fileName);
			if (result.status === 'error') throw new Error(result.error);
		} catch (openFailure) {
			setOpenError(errorMessage(openFailure));
		}
	};

	const startRename = (fileName: string) => {
		setActionError(null);
		setRenameInput(displayName(fileName));
		setRenameTarget(fileName);
	};

	const confirmRename = async () => {
		if (!renameTarget || actionPending) return;
		setActionPending(true);
		setActionError(null);
		try {
			const result = await commands.renameDrawing(renameTarget, renameInput);
			if (result.status === 'error') throw new Error(result.error);
			setRenameTarget(null);
		} catch (renameFailure) {
			setActionError(errorMessage(renameFailure));
		} finally {
			setActionPending(false);
		}
	};

	const confirmDelete = async () => {
		if (!deleteTarget || actionPending) return;
		setActionPending(true);
		setActionError(null);
		try {
			const result = await commands.deleteDrawing(deleteTarget);
			if (result.status === 'error') throw new Error(result.error);
			setDeleteTarget(null);
		} catch (deleteFailure) {
			setActionError(errorMessage(deleteFailure));
		} finally {
			setActionPending(false);
		}
	};

	return (
		<TabsContent value="draw" className="flex min-h-0 flex-col overflow-hidden data-hidden:hidden">
			<header className="flex items-center gap-2 px-4 pb-2 pt-1">
				<InputGroup className="border-none ring-2 ring-muted">
					<InputGroupAddon>
						<Search className="size-4" />
					</InputGroupAddon>
					<InputGroupInput
						type="search"
						value={searchQuery}
						onChange={(event) => setSearchQuery(event.target.value)}
						placeholder="Search drawings…"
						aria-label="Search drawings"
					/>
				</InputGroup>
				<Button
					size="icon"
					aria-label="New drawing"
					title="New drawing"
					onClick={() => void openDrawing(null)}
				>
					<FilePlus2 />
				</Button>
			</header>
			<DrawingListToggle />
			<div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
				{openError && (
					<div className="mb-3 rounded bg-destructive px-3 py-2 text-sm text-destructive-foreground">
						Could not open drawing: {openError}
					</div>
				)}
				{listView === 'shared-with-me' ? (
					<ReceivedDecksList />
				) : error ? (
					<div className="py-8 text-center text-sm text-destructive">
						Could not load drawings: {error.message}
					</div>
				) : isLoading ? (
					<div className="py-8 text-center text-sm text-muted-foreground">Loading drawings…</div>
				) : filteredDrawings.length === 0 ? (
					<div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-muted-foreground">
						<LineSquiggle className="size-7" />
						<span>
							{searchQuery.trim() ? 'No drawings match your search.' : 'No saved drawings yet.'}
						</span>
						{!searchQuery.trim() && (
							<Button variant="outline" size="sm" onClick={() => void openDrawing(null)}>
								Create a drawing
							</Button>
						)}
					</div>
				) : (
					<ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
						{filteredDrawings.map((drawing) => (
							<li
								key={drawing.fileName}
								className="relative overflow-hidden rounded-lg ring ring-accent"
							>
								<Button
									variant="ghost"
									className="h-auto w-full flex-col items-stretch gap-0 rounded-none p-0"
									onClick={() => void openDrawing(drawing.fileName)}
								>
									<DrawingPreview drawing={drawing} />
									<span className="flex min-w-0 items-baseline gap-2 py-2 pl-3 pr-11 text-left">
										<span className="min-w-0 flex-1 truncate">{displayName(drawing.fileName)}</span>
										<span className="shrink-0 text-xs font-normal text-muted-foreground">
											{new Date(drawing.modifiedAt).toLocaleDateString()}
										</span>
									</span>
								</Button>
								<DropdownMenu>
									<DropdownMenuTrigger
										render={
											<Button
												variant="ghost"
												size="icon-sm"
												className="absolute right-1 bottom-0.5"
												aria-label={`Actions for ${displayName(drawing.fileName)}`}
											/>
										}
									>
										<Ellipsis className="size-4" />
									</DropdownMenuTrigger>
									<DropdownMenuContent align="end">
										<DropdownMenuItem onClick={() => startRename(drawing.fileName)}>
											<Pencil />
											Rename
										</DropdownMenuItem>
										<DropdownMenuItem
											variant="destructive"
											onClick={() => {
												setActionError(null);
												setDeleteTarget(drawing.fileName);
											}}
										>
											<Trash2 />
											Delete
										</DropdownMenuItem>
									</DropdownMenuContent>
								</DropdownMenu>
							</li>
						))}
					</ul>
				)}
			</div>
			<Dialog
				open={renameTarget !== null}
				onOpenChange={(open) => {
					if (!open) setRenameTarget(null);
				}}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Rename drawing</DialogTitle>
						<DialogDescription>
							{renameTarget && `Enter a new name for "${displayName(renameTarget)}".`}
						</DialogDescription>
					</DialogHeader>
					<Input
						autoFocus
						value={renameInput}
						aria-label="Drawing name"
						onChange={(event) => setRenameInput(event.target.value)}
						onKeyDown={(event) => {
							if (event.key === 'Enter') void confirmRename();
						}}
					/>
					{actionError && <p className="text-sm text-destructive">{actionError}</p>}
					<DialogFooter>
						<Button variant="outline" onClick={() => setRenameTarget(null)}>
							Cancel
						</Button>
						<Button
							disabled={actionPending || !renameInput.trim()}
							onClick={() => void confirmRename()}
						>
							Rename
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
			<Dialog
				open={deleteTarget !== null}
				onOpenChange={(open) => {
					if (!open) setDeleteTarget(null);
				}}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Delete drawing?</DialogTitle>
						<DialogDescription>
							{deleteTarget && `"${displayName(deleteTarget)}" will be permanently deleted.`}
						</DialogDescription>
					</DialogHeader>
					{actionError && <p className="text-sm text-destructive">{actionError}</p>}
					<DialogFooter>
						<Button variant="outline" onClick={() => setDeleteTarget(null)}>
							Cancel
						</Button>
						<Button
							variant="destructive"
							disabled={actionPending}
							onClick={() => void confirmDelete()}
						>
							Delete
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</TabsContent>
	);
}

function drawingPreviewUrl(drawing: DrawingFile) {
	const base = platform() === 'windows' ? 'http://image.localhost' : 'image://localhost';
	const query = new URLSearchParams({ name: drawing.fileName, v: drawing.modifiedAt });
	return `${base}/drawing?${query}`;
}

/** 16:9 preview from the image protocol, or a placeholder if the drawing has none yet. */
function DrawingPreview({ drawing }: { drawing: DrawingFile }) {
	const src = drawingPreviewUrl(drawing);
	const [failedSrc, setFailedSrc] = useState<string | null>(null);
	const hasPreview = failedSrc !== src;
	return (
		<span
			className={cn(
				'flex aspect-video w-full items-center justify-center border-b border-accent',
				hasPreview ? 'bg-white' : 'bg-muted',
			)}
		>
			{!hasPreview ? (
				<LineSquiggle className="size-10 text-muted-foreground" />
			) : (
				<img
					src={src}
					alt=""
					loading="lazy"
					draggable={false}
					className="size-full object-contain"
					onError={() => setFailedSrc(src)}
				/>
			)}
		</span>
	);
}
