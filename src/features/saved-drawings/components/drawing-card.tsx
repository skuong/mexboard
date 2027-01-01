import { Ellipsis, Pencil, Trash2 } from 'lucide-react';
import type { DrawingFile } from '@/bindings';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { drawingName } from '@/features/drawing-files/lib/drawing-name';
import { DrawingPreview } from './drawing-preview';

type DrawingCardProps = {
	drawing: DrawingFile;
	onOpen: () => void;
	onRename: () => void;
	onDelete: () => void;
};

export function DrawingCard({ drawing, onOpen, onRename, onDelete }: DrawingCardProps) {
	const name = drawingName(drawing.fileName);

	return (
		<li className="relative overflow-hidden rounded-lg ring ring-accent">
			<Button
				variant="ghost"
				className="h-auto w-full flex-col items-stretch gap-0 rounded-none p-0"
				onClick={onOpen}
			>
				<DrawingPreview drawing={drawing} />
				<span className="flex min-w-0 items-baseline gap-2 py-2 pl-3 pr-11 text-left">
					<span className="min-w-0 flex-1 truncate">{name}</span>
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
							aria-label={`Actions for ${name}`}
						/>
					}
				>
					<Ellipsis className="size-4" />
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end">
					<DropdownMenuItem onClick={onRename}>
						<Pencil />
						Rename
					</DropdownMenuItem>
					<DropdownMenuItem variant="destructive" onClick={onDelete}>
						<Trash2 />
						Delete
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
		</li>
	);
}
