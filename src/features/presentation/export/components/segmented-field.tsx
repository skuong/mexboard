import { useId } from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

type SegmentedFieldProps<Value extends string> = {
	label: string;
	value: Value;
	options: readonly Value[];
	optionLabels: Record<Value, string>;
	onChange: (value: Value) => void;
};

/** A labelled row of buttons where exactly one is chosen. */
export function SegmentedField<Value extends string>({
	label,
	value,
	options,
	optionLabels,
	onChange,
}: SegmentedFieldProps<Value>) {
	const labelId = useId();
	return (
		<div className="flex items-center justify-between gap-4">
			<span id={labelId} className="text-sm text-foreground">
				{label}
			</span>
			<ToggleGroup
				variant="outline"
				size="sm"
				value={[value]}
				onValueChange={(chosen) => {
					// Pressing the chosen button again leaves the choice as it is.
					const picked = chosen[chosen.length - 1];
					if (picked) onChange(picked as Value);
				}}
				aria-labelledby={labelId}
			>
				{options.map((option) => (
					<ToggleGroupItem key={option} value={option} className="cursor-pointer text-xs">
						{optionLabels[option]}
					</ToggleGroupItem>
				))}
			</ToggleGroup>
		</div>
	);
}
