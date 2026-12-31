import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogTitle } from '@/components/ui/dialog';
import { useWindowEvent } from '@/hooks/use-window-event';
import { openTemplateGallery, useTemplateGalleryStore } from '../stores/template-gallery-store';
import { BoardDialogContent } from './board-dialog-content';
import { TemplateBrowser } from './template-browser';

export function TemplateGalleryDialog() {
	const open = useTemplateGalleryStore((state) => state.open);
	const setOpen = useTemplateGalleryStore((state) => state.setOpen);
	useWindowEvent('drawing::browse-templates', openTemplateGallery);

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<BoardDialogContent>
				<div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-8 pt-7 pb-14">
					<DialogTitle className="inline-block text-5xl leading-none font-semibold tracking-tighter">
						Templates
						<TitleUnderline />
					</DialogTitle>
					<TemplateBrowser />
				</div>
				<DialogClose
					render={<Button variant="ghost" size="icon-lg" className="absolute top-6 right-7" />}
					aria-label="Close templates"
				>
					<X />
				</DialogClose>
			</BoardDialogContent>
		</Dialog>
	);
}

function TitleUnderline() {
	return (
		<svg
			viewBox="0 0 300 20"
			preserveAspectRatio="none"
			className="mt-1 block h-2.5 w-full text-[#4f8cff]"
			aria-hidden="true"
		>
			<path
				d="M4 14C60 4 120 18 180 9S270 6 296 12"
				fill="none"
				stroke="currentColor"
				strokeWidth="4"
				strokeLinecap="round"
			/>
		</svg>
	);
}
