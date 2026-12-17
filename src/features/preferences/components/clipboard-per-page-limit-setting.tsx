import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { clipboardPerPageLimitOptions } from '@/features/clipboard/constant/clipboard-per-page-limit-options';
import { useClipboardPerPageLimitStore } from '@/features/clipboard/stores/use-clipboard-per-page-limit-store';

/** How many clips the clipboard list loads at a time. */
export function ClipboardPerPageLimitSetting() {
	const { perPageLimit, setPerPageLimit } = useClipboardPerPageLimitStore();

	return (
		<ToggleGroup
			variant="outline"
			size="sm"
			aria-label="Clips per page"
			value={[String(perPageLimit)]}
			onValueChange={(value) => {
				if (value.length > 0) setPerPageLimit(Number(value[value.length - 1]));
			}}
		>
			{clipboardPerPageLimitOptions.map((option) => (
				<ToggleGroupItem key={option} value={String(option)} className="cursor-pointer text-xs">
					{option}
				</ToggleGroupItem>
			))}
		</ToggleGroup>
	);
}
