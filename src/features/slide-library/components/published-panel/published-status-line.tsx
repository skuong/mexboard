import { cn } from '@/lib/utils';
import { usePanelPublication } from '../../hooks/use-panel-publication';

/** Whether people can watch the deck now, and where they find it. */
export function PublishedStatusLine() {
	const { deck } = usePanelPublication();
	if (!deck) return null;
	const isHidden = deck.status === 'hidden';
	const where =
		deck.visibility === 'listed' ? 'Live on the slide library' : 'Live for people with the link';

	return (
		<p className="flex items-center gap-2 text-sm font-medium">
			<span className={cn('size-2 rounded-full', isHidden ? 'bg-amber-500' : 'bg-emerald-500')} />
			{isHidden ? 'Hidden while Mexboard reviews reports about it' : where}
		</p>
	);
}
