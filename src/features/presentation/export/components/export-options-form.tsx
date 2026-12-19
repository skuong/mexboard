import { useId } from 'react';
import { Switch } from '@/components/ui/switch';
import { BACKGROUND_LABELS, PAGE_MODE_LABELS } from '../lib/format-labels';
import { FORMAT_CAPABILITIES, PAGE_MODES } from '../model/export-options';
import { useExportDialogStore } from '../stores/export-dialog-store';
import { SegmentedField } from './segmented-field';

/** The options the chosen format uses; a format with none says what it does instead. */
export function ExportOptionsForm() {
	const options = useExportDialogStore((state) => state.options);
	const changeOptions = useExportDialogStore((state) => state.changeOptions);
	const notesId = useId();
	const { hasPages, hasNotes, backgrounds } = FORMAT_CAPABILITIES[options.format];

	if (!hasPages) {
		return (
			<p className="text-sm text-muted-foreground">
				The page plays every slide with its animations. Use the arrow keys or click to move on, and
				press F for full screen.
			</p>
		);
	}
	return (
		<div className="flex flex-col gap-3">
			<SegmentedField
				label="Pages"
				value={options.pageMode}
				options={PAGE_MODES}
				optionLabels={PAGE_MODE_LABELS}
				onChange={(pageMode) => changeOptions({ pageMode })}
			/>
			{hasNotes && (
				<div className="flex items-center justify-between gap-4">
					<label htmlFor={notesId} className="text-sm text-foreground">
						{options.format === 'pdf' ? 'Add speaker notes under each page' : 'Add speaker notes'}
					</label>
					<Switch
						id={notesId}
						checked={options.includeNotes}
						onCheckedChange={(includeNotes) => changeOptions({ includeNotes })}
					/>
				</div>
			)}
			{backgrounds.length > 1 && (
				<SegmentedField
					label="Background"
					value={options.background}
					options={backgrounds}
					optionLabels={BACKGROUND_LABELS}
					onChange={(background) => changeOptions({ background })}
				/>
			)}
		</div>
	);
}
