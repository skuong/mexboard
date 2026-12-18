import { cn } from '@/lib/utils';
import { FORMAT_LABELS } from '../lib/format-labels';
import { EXPORT_FORMATS, type ExportFormat, FORMAT_CAPABILITIES } from '../model/export-options';
import { useExportDialogStore } from '../stores/export-dialog-store';

/** The formats to export to, as a column of choices. */
export function FormatList() {
	const format = useExportDialogStore((state) => state.options.format);
	const changeOptions = useExportDialogStore((state) => state.changeOptions);

	return (
		<fieldset className="flex flex-col gap-2">
			<legend className="sr-only">Format</legend>
			{EXPORT_FORMATS.map((option) => (
				<FormatChoice
					key={option}
					format={option}
					selected={option === format}
					onSelect={() => changeOptions({ format: option })}
				/>
			))}
		</fieldset>
	);
}

type FormatChoiceProps = { format: ExportFormat; selected: boolean; onSelect: () => void };

function FormatChoice({ format, selected, onSelect }: FormatChoiceProps) {
	const { title, description, icon: Icon } = FORMAT_LABELS[format];
	const { available } = FORMAT_CAPABILITIES[format];
	return (
		<label
			className={cn(
				'flex cursor-pointer gap-3 rounded-lg border p-3 text-foreground transition-colors',
				'has-focus-visible:ring-2 has-focus-visible:ring-ring/50',
				'has-disabled:cursor-not-allowed has-disabled:opacity-50',
				selected ? 'border-foreground bg-muted' : 'border-border hover:bg-muted/50',
			)}
		>
			<input
				type="radio"
				name="export-format"
				value={format}
				checked={selected}
				disabled={!available}
				onChange={onSelect}
				className="sr-only"
			/>
			<Icon className="mt-0.5 size-4 shrink-0" />
			<span className="flex flex-col gap-0.5">
				<span className="text-sm font-medium">{title}</span>
				<span className="text-xs text-muted-foreground">{description}</span>
			</span>
		</label>
	);
}
