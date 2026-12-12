import { X } from 'lucide-react';
import { type KeyboardEvent, type ReactNode, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetClose, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { useSelectedIconStore } from '@/features/icons/stores/selected-icon-store';

type IconSheetFrameProps = {
	isOpen: boolean;
	/** Read by screen readers as the sheet's name. */
	title: string;
	/** Run by Enter, unless a button or field has focus. */
	onPaste: () => void;
	children: ReactNode;
};

/**
 * The bottom sheet an icon opens in. Enter pastes, Escape closes, and the
 * left and right arrows step to the neighbouring icon in the grid.
 */
export function IconSheetFrame({ isOpen, title, onPaste, children }: IconSheetFrameProps) {
	const closeIcon = useSelectedIconStore((state) => state.closeIcon);
	const openNeighborIcon = useSelectedIconStore((state) => state.openNeighborIcon);
	const startFocusRef = useRef<HTMLDivElement>(null);

	const handleKeyDown = (event: KeyboardEvent) => {
		const target = event.target as HTMLElement;
		if (target.closest('button, input, a')) return;

		if (event.key === 'Enter') {
			event.preventDefault();
			onPaste();
		} else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
			event.preventDefault();
			openNeighborIcon(event.key === 'ArrowLeft' ? -1 : 1);
		}
	};

	return (
		<Sheet open={isOpen} onOpenChange={(open) => !open && closeIcon()}>
			<SheetContent
				side="bottom"
				showCloseButton={false}
				initialFocus={startFocusRef}
				onKeyDown={handleKeyDown}
				overlayClassName="bg-black/50 supports-backdrop-filter:backdrop-blur-none"
				className="gap-0 rounded-t-2xl bg-background px-5 pt-2.5 pb-5 shadow-2xl ring-1 ring-border"
			>
				<div
					ref={startFocusRef}
					tabIndex={-1}
					aria-hidden="true"
					className="mx-auto mb-3.5 h-1 w-9 rounded-full bg-border outline-none"
				/>
				<SheetTitle className="sr-only">{title}</SheetTitle>
				<SheetClose
					render={
						<Button
							variant="secondary"
							size="icon-sm"
							className="absolute top-3.5 right-3.5 cursor-pointer"
						/>
					}
				>
					<X className="size-4" />
					<span className="sr-only">Close</span>
				</SheetClose>
				{children}
			</SheetContent>
		</Sheet>
	);
}
