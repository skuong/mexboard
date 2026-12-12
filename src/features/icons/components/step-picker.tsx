import { cn } from '@/utils/cn';

type StepPickerProps = {
	label: string;
	options: readonly number[];
	value: number;
	onChange: (value: number) => void;
};

/** A row of numbered choices, such as icon sizes, labelled on the left. */
export function StepPicker({ label, options, value, onChange }: StepPickerProps) {
	return (
		<div className="grid grid-cols-[3.25rem_1fr] items-center">
			<span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground/80">
				{label}
			</span>
			<fieldset aria-label={label} className="flex min-w-0 h-8 rounded-md bg-muted p-0.5">
				{options.map((option) => (
					<button
						key={option}
						type="button"
						aria-pressed={option === value}
						onClick={() => onChange(option)}
						className={cn(
							'flex-1 cursor-pointer rounded-sm text-xs tabular-nums text-muted-foreground transition-colors hover:text-foreground',
							option === value &&
								'bg-background font-semibold text-foreground shadow-xs ring-1 ring-border',
						)}
					>
						{option}
					</button>
				))}
			</fieldset>
		</div>
	);
}
