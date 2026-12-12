import { StepPicker } from '@/features/icons/components/step-picker';
import {
	LUCIDE_SIZE_OPTIONS,
	LUCIDE_STROKE_WIDTH_OPTIONS,
} from '@/features/icons/lucide/lucide-icon-style';
import { useIconPreferencesStore } from '@/features/icons/stores/icon-preferences-store';

/** Size and stroke width for pasting and copying, shared with the grid's style menu. */
export function LucideStyleSteps() {
	const lucideStyle = useIconPreferencesStore((state) => state.lucideStyle);
	const setLucideStyle = useIconPreferencesStore((state) => state.setLucideStyle);

	return (
		<div className="mt-4.5 flex flex-col gap-2">
			<StepPicker
				label="Size"
				options={LUCIDE_SIZE_OPTIONS}
				value={lucideStyle.size}
				onChange={(size) => setLucideStyle({ ...lucideStyle, size })}
			/>
			<StepPicker
				label="Stroke"
				options={LUCIDE_STROKE_WIDTH_OPTIONS}
				value={lucideStyle.strokeWidth}
				onChange={(strokeWidth) => setLucideStyle({ ...lucideStyle, strokeWidth })}
			/>
		</div>
	);
}
