import { Send } from 'lucide-react';

/** Covers the window while files are dragged over it. Dropping opens the send dialog. */
export function DropFilesOverlay({ draggedCount }: { draggedCount: number }) {
	if (draggedCount === 0) return null;

	return (
		<div className="pointer-events-none absolute inset-2 z-50 flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary bg-background/90">
			<Send className="size-6 text-primary" />
			<p className="text-sm">
				Drop to send {draggedCount === 1 ? '1 file' : `${draggedCount} files`} to your devices
			</p>
		</div>
	);
}
