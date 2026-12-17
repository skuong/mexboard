import { ChevronRight, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type SettingsRowContentProps = {
	icon?: LucideIcon;
	label: ReactNode;
	description?: ReactNode;
	/** Destructive rows, such as clearing history, show their label in red. */
	isDestructive?: boolean;
};

function SettingsRowContent({
	icon: Icon,
	label,
	description,
	isDestructive,
}: SettingsRowContentProps) {
	return (
		<>
			{Icon && (
				<Icon
					className={cn(
						'size-4 shrink-0',
						isDestructive ? 'text-destructive' : 'text-muted-foreground',
					)}
				/>
			)}
			<div className="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
				<span className={cn('text-sm', isDestructive && 'text-destructive')}>{label}</span>
				{description && <span className="text-xs text-muted-foreground">{description}</span>}
			</div>
		</>
	);
}

const ROW_CLASS_NAME = 'flex min-h-12 w-full items-center gap-3 px-3 py-2.5';

/** A row with a label on the left and a control, such as a switch, on the right. */
export function SettingsRow({
	children,
	className,
	...content
}: SettingsRowContentProps & { children?: ReactNode; className?: string }) {
	return (
		<div className={cn(ROW_CLASS_NAME, className)}>
			<SettingsRowContent {...content} />
			{children}
		</div>
	);
}

/** A row the user presses, to open a page or run an action. */
export function SettingsButtonRow({
	onClick,
	value,
	showChevron = false,
	disabled,
	...content
}: SettingsRowContentProps & {
	onClick: () => void;
	/** The current value, shown before the chevron, such as "On". */
	value?: ReactNode;
	showChevron?: boolean;
	disabled?: boolean;
}) {
	return (
		<button
			type="button"
			onClick={onClick}
			disabled={disabled}
			className={cn(
				ROW_CLASS_NAME,
				'cursor-pointer transition-colors hover:bg-muted/60 disabled:pointer-events-none disabled:opacity-50',
			)}
		>
			<SettingsRowContent {...content} />
			{value && <span className="text-sm text-muted-foreground">{value}</span>}
			{showChevron && <ChevronRight className="size-4 text-muted-foreground" />}
		</button>
	);
}
