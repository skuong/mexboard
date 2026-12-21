import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { slideCountLabel } from '../../lib/slide-count-label';
import { usePublishDialogStore } from '../../stores/publish-dialog-store';

type ListItem = { label: string; isPublic: boolean };

/** A plain list of what the public copy holds and what it leaves out. */
export function WhatGoesPublicList() {
	const slideCount = usePublishDialogStore((state) => state.scene?.slides.length ?? 0);
	const allowCopy = usePublishDialogStore((state) => state.form.allowCopy);
	const includeNotes = usePublishDialogStore((state) => state.form.includeNotes);
	const visibility = usePublishDialogStore((state) => state.form.visibility);

	const items: ListItem[] = [
		{ label: `${slideCountLabel(slideCount)}, as pictures`, isPublic: true },
		{ label: 'Title, description and tags', isPublic: true },
		{ label: 'The drawing file, so people can copy it', isPublic: allowCopy },
		{ label: 'Speaker notes', isPublic: includeNotes },
		{ label: 'A listing in the library and its search', isPublic: visibility === 'listed' },
		{ label: 'Your email and your other drawings', isPublic: false },
	];

	return (
		<div className="flex flex-col gap-2">
			<span className="text-sm font-medium">What goes public</span>
			<ul className="flex flex-col gap-1.5 text-sm">
				{items.map((item) => (
					<li
						key={item.label}
						className={cn('flex items-center gap-2', !item.isPublic && 'text-muted-foreground')}
					>
						{item.isPublic ? (
							<Check className="size-4 text-primary" aria-label="Public" />
						) : (
							<X className="size-4" aria-label="Stays private" />
						)}
						{item.label}
					</li>
				))}
			</ul>
		</div>
	);
}
