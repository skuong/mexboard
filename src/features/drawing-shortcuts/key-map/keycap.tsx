import { cn } from '@/lib/utils';
import type { Command } from '../commands/command';
import { HOME_CODES } from '../keys/left-half-keys';

type KeycapProps = {
	/** What is printed on the key. */
	cap: string;
	code: string;
	command: Command | null;
	isLit: boolean;
	widthPercent: number;
	onPress: () => void;
};

/** One key: its letter, and under it what it does now. The four resting keys are darker. */
export function Keycap({ cap, code, command, isLit, widthPercent, onPress }: KeycapProps) {
	return (
		<div className="shrink-0 px-0.5" style={{ width: `${widthPercent}%` }}>
			<button
				type="button"
				aria-label={`${cap}: ${command?.label ?? 'not used'}`}
				title={command?.label}
				onClick={onPress}
				className={cn(
					'flex h-11 w-full flex-col items-start justify-between overflow-hidden rounded-md border border-b-2 bg-card px-1.5 py-1 text-left leading-none text-card-foreground transition-colors',
					HOME_CODES.has(code) && 'border-foreground/50 bg-muted',
					!command && 'opacity-45',
					isLit && 'border-primary bg-primary text-primary-foreground',
				)}
			>
				<span className="text-[11px] font-medium opacity-60">{cap}</span>
				<span className="w-full truncate text-xs font-semibold">{command?.keyLabel}</span>
			</button>
		</div>
	);
}
