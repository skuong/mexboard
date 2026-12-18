import { ChevronDown } from 'lucide-react';
import { useId } from 'react';
import { Label } from '@/components/ui/label';

type FieldSelectProps<Value extends string> = {
	label: string;
	value: Value;
	options: readonly Value[];
	optionLabels: Record<Value, string>;
	onChange: (value: Value) => void;
};

/** A labelled native dropdown, which works the same inside Excalidraw's sidebar. */
export function FieldSelect<Value extends string>({
	label,
	value,
	options,
	optionLabels,
	onChange,
}: FieldSelectProps<Value>) {
	const id = useId();
	return (
		<div className="flex flex-col gap-1.5">
			<Label htmlFor={id} className="text-xs text-muted-foreground">
				{label}
			</Label>
			<div className="relative">
				<select
					id={id}
					value={value}
					onChange={(event) => onChange(event.target.value as Value)}
					className="h-8 w-full appearance-none rounded-lg border border-border bg-background pr-8 pl-2.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
				>
					{options.map((option) => (
						<option key={option} value={option}>
							{optionLabels[option]}
						</option>
					))}
				</select>
				<ChevronDown className="pointer-events-none absolute top-2 right-2.5 size-4 text-muted-foreground" />
			</div>
		</div>
	);
}
