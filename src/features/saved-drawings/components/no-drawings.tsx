import { LineSquiggle } from 'lucide-react';
import { Button } from '@/components/ui/button';

type NoDrawingsProps = {
	isSearching: boolean;
	onCreate: () => void;
};

export function NoDrawings({ isSearching, onCreate }: NoDrawingsProps) {
	return (
		<div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-muted-foreground">
			<LineSquiggle className="size-7" />
			<span>{isSearching ? 'No drawings match your search.' : 'No saved drawings yet.'}</span>
			{!isSearching && (
				<Button variant="outline" size="sm" onClick={onCreate}>
					Create a drawing
				</Button>
			)}
		</div>
	);
}
