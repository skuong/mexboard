import { ChevronLeft, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DialogClose, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useStartFromTemplate } from '../hooks/use-start-from-template';
import type { Template } from '../lib/templates-api';
import { closeTemplateGallery } from '../stores/template-gallery-store';
import { TemplatePlayer } from './template-player';

export function TemplatePreview({ template }: { template: Template }) {
	const { mutate: start, isPending, error } = useStartFromTemplate(template);

	return (
		<>
			<header className="flex justify-between px-5 py-4">
				<DialogClose render={<Button variant="ghost" size="lg" />}>
					<ChevronLeft />
					All templates
				</DialogClose>
				<Button
					variant="ghost"
					size="icon-lg"
					aria-label="Close templates"
					onClick={closeTemplateGallery}
				>
					<X />
				</Button>
			</header>
			<div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_20rem] items-center gap-7 overflow-y-auto px-8 pb-8">
				<TemplatePlayer template={template} />
				<section className="grid gap-4 rounded-xl border bg-card p-5 shadow-lg">
					<DialogTitle className="text-xl leading-tight font-semibold">
						{template.title}
					</DialogTitle>
					<DialogDescription className="whitespace-pre-line text-card-foreground">
						{template.description}
					</DialogDescription>
					<Button size="lg" disabled={isPending} onClick={() => start()}>
						{isPending ? 'Getting it ready…' : 'Use this template'}
					</Button>
					{error && (
						<p role="alert" className="text-sm text-destructive">
							{error.message}
						</p>
					)}
				</section>
			</div>
		</>
	);
}
