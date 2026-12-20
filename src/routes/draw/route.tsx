import {
	Excalidraw,
	exportToBlob,
	getNonDeletedElements,
	hashElementsVersion,
	serializeAsJSON,
} from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { AppState, BinaryFiles, ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { createFileRoute } from '@tanstack/react-router';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { useTheme } from 'next-themes';
import { useCallback, useEffect, useRef, useState } from 'react';
import { commands } from '@/bindings';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useDrawingLibrary } from '@/features/drawing-library/hooks/use-drawing-library';
import { LIBRARY_RETURN_URL } from '@/features/drawing-library/lib/library-links';
import { PresentationSidebar } from '@/features/presentation/editor/components/presentation-sidebar';
import { PresentationTopRight } from '@/features/presentation/editor/components/presentation-top-right';
import { usePresentationEditor } from '@/features/presentation/editor/hooks/use-presentation-editor';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { applySceneDocument } from '@/features/shared-decks/lib/apply-scene-document';
import { openSharedDeckInEditor } from '@/features/shared-decks/lib/open-shared-deck-in-editor';
import { useSharedDeckViewStore } from '@/features/shared-decks/stores/shared-deck-view-store';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';

export const Route = createFileRoute('/draw')({
	component: RouteComponent,
});

type PendingTransition =
	| { type: 'close' }
	| { type: 'open'; fileName: string | null }
	| { type: 'open-shared-deck'; deckId: string };

function toDrawingFileName(requestedName: string) {
	const trimmed = requestedName.trim();
	// Keep an existing extension's casing so files created elsewhere round-trip.
	const existing = trimmed.match(/\.excalidraw$/i)?.[0];
	const extension = existing ?? '.excalidraw';
	const stem = (existing ? trimmed.slice(0, -existing.length) : trimmed).trim();
	if (!stem || stem === '.' || stem === '..' || /[\\/:*?"<>|]/.test(stem)) return null;
	return `${stem}${extension}`;
}

// Defined once so Excalidraw doesn't redraw its toolbar on every render.
const renderPresentationTopRight = () => <PresentationTopRight />;

function RouteComponent() {
	const { resolvedTheme } = useTheme();
	const [api, setApi] = useState<ExcalidrawImperativeAPI | null>(null);
	const currentFileRef = useRef<string | null>(null);
	const savedHashRef = useRef<number | null>(null);
	const pendingTransitionRef = useRef<PendingTransition | null>(null);
	const [closePromptOpen, setClosePromptOpen] = useState(false);
	const [namePromptOpen, setNamePromptOpen] = useState(false);
	const [fileNameInput, setFileNameInput] = useState('');
	const [overwriteName, setOverwriteName] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);
	const server = useSyncServer();
	const viewingSharedDeck = useSharedDeckViewStore((state) => state.openedDeck !== null);
	useDrawingLibrary(api);
	usePresentationEditor(api);

	const markClean = useCallback(
		(fileName: string | null, elements = api?.getSceneElementsIncludingDeleted()) => {
			currentFileRef.current = fileName;
			usePresentationEditorStore.getState().setDrawingFileName(fileName);
			savedHashRef.current = elements ? hashElementsVersion(elements) : null;
		},
		[api],
	);

	const isDirty = useCallback(() => {
		// A deck someone shared is read-only, so there is nothing to save.
		if (!api || useSharedDeckViewStore.getState().openedDeck) return false;
		const elements = api.getSceneElementsIncludingDeleted();
		if (currentFileRef.current === null) return getNonDeletedElements(elements).length > 0;
		return hashElementsVersion(elements) !== savedHashRef.current;
	}, [api]);

	const loadDrawing = useCallback(
		async (fileName: string | null) => {
			if (!api) return;
			setError(null);
			useSharedDeckViewStore.getState().setOpenedDeck(null);
			try {
				if (fileName) {
					const result = await commands.readDrawing(fileName);
					if (result.status === 'error') throw new Error(result.error);
					applySceneDocument(api, result.data);
				} else {
					api.resetScene();
				}
				api.history.clear();
				markClean(fileName);
			} catch (loadError) {
				setError(loadError instanceof Error ? loadError.message : String(loadError));
			}
		},
		[api, markClean],
	);

	const loadSharedDeck = useCallback(
		async (deckId: string) => {
			if (!api) return;
			setError(null);
			try {
				await openSharedDeckInEditor(api, server, deckId);
				markClean(null);
			} catch (loadError) {
				setError(loadError instanceof Error ? loadError.message : String(loadError));
			}
		},
		[api, markClean, server],
	);

	const saveToFile = useCallback(
		async (requestedName: string, confirmOverwrite = false) => {
			const name = toDrawingFileName(requestedName);
			if (!name) {
				setError('Enter a valid drawing name.');
				return false;
			}
			if (!api) return false;
			if (name !== currentFileRef.current && !confirmOverwrite) {
				const exists = await commands.drawingExists(name);
				if (exists.status === 'error') {
					setError(exists.error);
					return false;
				}
				if (exists.data) {
					setOverwriteName(name);
					return false;
				}
			}
			try {
				// Snapshot the scene so edits made while saving still count as unsaved.
				const elements = api.getSceneElementsIncludingDeleted();
				const appState = api.getAppState();
				const files = api.getFiles();
				const content = serializeAsJSON(elements, appState, files, 'local');
				const thumbnail = await createThumbnail(elements, appState, files);
				const result = await commands.saveDrawing(name, content, thumbnail);
				if (result.status === 'error') throw new Error(result.error);
				markClean(name, elements);
				setError(null);
				setOverwriteName(null);
				setNamePromptOpen(false);
				return true;
			} catch (saveError) {
				setError(saveError instanceof Error ? saveError.message : String(saveError));
				return false;
			}
		},
		[api, markClean],
	);

	const completePendingTransition = useCallback(async () => {
		const transition = pendingTransitionRef.current;
		pendingTransitionRef.current = null;
		setClosePromptOpen(false);
		if (!transition) return;
		if (transition.type === 'close') {
			// destroy() skips the close-requested handler, so it won't prompt again.
			await getCurrentWindow().destroy();
		} else if (transition.type === 'open-shared-deck') {
			await loadSharedDeck(transition.deckId);
		} else {
			await loadDrawing(transition.fileName);
		}
	}, [loadDrawing, loadSharedDeck]);

	const save = useCallback(async () => {
		if (currentFileRef.current) {
			const saved = await saveToFile(currentFileRef.current, true);
			if (saved) await completePendingTransition();
			return;
		}
		setClosePromptOpen(false);
		setFileNameInput(defaultDrawingName());
		setOverwriteName(null);
		setNamePromptOpen(true);
	}, [completePendingTransition, saveToFile]);

	const requestTransition = useCallback(
		(transition: PendingTransition) => {
			if (isDirty()) {
				pendingTransitionRef.current = transition;
				setClosePromptOpen(true);
			} else {
				pendingTransitionRef.current = transition;
				void completePendingTransition();
			}
		},
		[isDirty, completePendingTransition],
	);

	// Initial load once the Excalidraw API is ready.
	const initialLoadDoneRef = useRef(false);
	useEffect(() => {
		if (!api || initialLoadDoneRef.current) return;
		initialLoadDoneRef.current = true;
		const params = new URLSearchParams(window.location.hash.split('?')[1] ?? '');
		const sharedDeckId = params.get('shared_deck');
		if (sharedDeckId) void loadSharedDeck(sharedDeckId);
		else void loadDrawing(params.get('file_name'));
	}, [api, loadDrawing, loadSharedDeck]);

	useEffect(() => {
		let disposed = false;
		const unlisteners: (() => void)[] = [];
		const track = (promise: Promise<() => void>) => {
			void promise.then((unlisten) => {
				if (disposed) unlisten();
				else unlisteners.push(unlisten);
			});
		};
		track(
			getCurrentWindow().onCloseRequested((event) => {
				if (!isDirty()) return;
				event.preventDefault();
				pendingTransitionRef.current = { type: 'close' };
				setClosePromptOpen(true);
			}),
		);
		track(
			getCurrentWindow().listen<string | null>('drawing::open', (event) => {
				requestTransition({ type: 'open', fileName: event.payload });
			}),
		);
		track(
			getCurrentWindow().listen<string>('drawing::open-shared-deck', (event) => {
				requestTransition({ type: 'open-shared-deck', deckId: event.payload });
			}),
		);
		track(
			getCurrentWindow().listen<{ from: string; to: string }>('drawing::renamed', (event) => {
				if (currentFileRef.current !== event.payload.from) return;
				currentFileRef.current = event.payload.to;
				usePresentationEditorStore.getState().setDrawingFileName(event.payload.to);
			}),
		);
		track(
			getCurrentWindow().listen<string>('drawing::deleted', (event) => {
				if (currentFileRef.current !== event.payload) return;
				// Keep the canvas, but treat it as a new, unsaved drawing.
				currentFileRef.current = null;
				usePresentationEditorStore.getState().setDrawingFileName(null);
				setError('This drawing was deleted. Save it to keep a copy.');
			}),
		);
		return () => {
			disposed = true;
			for (const unlisten of unlisteners) unlisten();
		};
	}, [isDirty, requestTransition]);

	useEffect(() => {
		const handleSaveShortcut = (event: KeyboardEvent) => {
			if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
				event.preventDefault();
				if (useSharedDeckViewStore.getState().openedDeck) return;
				void save();
			}
		};
		window.addEventListener('keydown', handleSaveShortcut);
		return () => window.removeEventListener('keydown', handleSaveShortcut);
	}, [save]);

	const handleNamedSave = async () => {
		const name = toDrawingFileName(fileNameInput);
		const saved = await saveToFile(fileNameInput, name !== null && overwriteName === name);
		if (saved) await completePendingTransition();
	};

	const cancelTransition = () => {
		setClosePromptOpen(false);
		pendingTransitionRef.current = null;
	};

	return (
		<div className="h-screen w-screen overflow-hidden">
			<Excalidraw
				theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
				excalidrawAPI={setApi}
				viewModeEnabled={viewingSharedDeck}
				libraryReturnUrl={LIBRARY_RETURN_URL}
				renderTopRightUI={renderPresentationTopRight}
			>
				<PresentationSidebar />
			</Excalidraw>
			<Dialog
				open={closePromptOpen}
				onOpenChange={(open) => {
					if (!open) cancelTransition();
				}}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Save drawing?</DialogTitle>
						<DialogDescription>
							This drawing has not been saved, or has changes since its last save.
						</DialogDescription>
					</DialogHeader>
					{error && <p className="text-sm text-destructive">{error}</p>}
					<DialogFooter>
						<Button variant="ghost" onClick={() => void completePendingTransition()}>
							Discard
						</Button>
						<Button variant="outline" onClick={cancelTransition}>
							Cancel
						</Button>
						<Button onClick={() => void save()}>Save</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
			<Dialog
				open={namePromptOpen}
				onOpenChange={(open) => {
					setNamePromptOpen(open);
					if (!open) setOverwriteName(null);
				}}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Name drawing</DialogTitle>
						<DialogDescription>
							The file will be saved with the .excalidraw extension.
						</DialogDescription>
					</DialogHeader>
					<Input
						autoFocus
						value={fileNameInput}
						onChange={(event) => {
							setFileNameInput(event.target.value);
							setOverwriteName(null);
						}}
						onKeyDown={(event) => {
							if (event.key === 'Enter') void handleNamedSave();
						}}
					/>
					{overwriteName && (
						<p className="text-sm text-destructive">
							A drawing with this name exists. Save again to overwrite it.
						</p>
					)}
					{error && <p className="text-sm text-destructive">{error}</p>}
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => {
								setNamePromptOpen(false);
								if (pendingTransitionRef.current) setClosePromptOpen(true);
							}}
						>
							Cancel
						</Button>
						<Button onClick={() => void handleNamedSave()}>
							{overwriteName ? 'Overwrite' : 'Save'}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
			{error && !closePromptOpen && !namePromptOpen && (
				<div className="fixed bottom-4 left-4 z-50 rounded bg-destructive px-3 py-2 text-sm text-destructive-foreground">
					{error}
				</div>
			)}
		</div>
	);
}

const THUMBNAIL_MAX_SIZE = 1280;

/**
 * Renders a PNG preview of the scene as base64, or null for an empty canvas.
 * Always uses the light theme so previews look the same whatever the app theme.
 * A failed preview must never block the save.
 */
async function createThumbnail(
	elements: readonly ExcalidrawElement[],
	appState: AppState,
	files: BinaryFiles,
): Promise<string | null> {
	const visibleElements = getNonDeletedElements(elements);
	if (visibleElements.length === 0) return null;
	try {
		const blob = await exportToBlob({
			elements: visibleElements,
			appState: { ...appState, exportBackground: true, exportWithDarkMode: false },
			files,
			mimeType: 'image/png',
			maxWidthOrHeight: THUMBNAIL_MAX_SIZE,
		});
		return await blobToBase64(blob);
	} catch (thumbnailError) {
		console.warn('Could not create drawing preview', thumbnailError);
		return null;
	}
}

function blobToBase64(blob: Blob): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result).split(',', 2)[1] ?? '');
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(blob);
	});
}

function defaultDrawingName() {
	const date = new Date();
	const pad = (value: number) => String(value).padStart(2, '0');
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}_${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`;
}
