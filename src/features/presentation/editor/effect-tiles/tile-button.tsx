import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import './effect-tiles.css';

type TileButtonProps = { label: string; picked: boolean; onPick: () => void; children: ReactNode };

/** One choice in a grid of tiles, with a small sample of what it does above its name. */
export function TileButton({ label, picked, onPick, children }: TileButtonProps) {
	return (
		<button
			type="button"
			role="radio"
			aria-checked={picked}
			data-picked={picked}
			onClick={onPick}
			className={cn(
				'effect-tile flex flex-col items-center gap-1 rounded-lg border px-1 py-1.5 text-[11px] text-muted-foreground transition-colors',
				'hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring',
				picked && 'border-primary bg-primary/10 font-medium text-foreground',
			)}
		>
			<span className="relative grid h-6 w-11 place-items-center overflow-hidden rounded">
				{children}
			</span>
			{label}
		</button>
	);
}
