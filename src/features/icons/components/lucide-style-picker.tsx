import { SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
	LUCIDE_SIZE_OPTIONS,
	LUCIDE_STROKE_WIDTH_OPTIONS,
} from '@/features/icons/lucide/lucide-icon-style';
import { useIconPreferencesStore } from '@/features/icons/stores/icon-preferences-store';

/** Chooses the size and stroke width used when Lucide icons are pasted or copied. */
export function LucideStylePicker() {
	const lucideStyle = useIconPreferencesStore((state) => state.lucideStyle);
	const setLucideStyle = useIconPreferencesStore((state) => state.setLucideStyle);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						variant="outline"
						size="xs"
						title="Size and stroke width for pasting and copying"
						className="cursor-pointer font-normal text-muted-foreground"
					>
						<SlidersHorizontal className="size-3.5" />
						{lucideStyle.size}px · {lucideStyle.strokeWidth}
					</Button>
				}
			/>
			<DropdownMenuContent align="end">
				<DropdownMenuGroup>
					<DropdownMenuLabel>Size</DropdownMenuLabel>
					<DropdownMenuRadioGroup
						value={String(lucideStyle.size)}
						onValueChange={(size) => setLucideStyle({ ...lucideStyle, size: Number(size) })}
					>
						{LUCIDE_SIZE_OPTIONS.map((size) => (
							<DropdownMenuRadioItem key={size} value={String(size)}>
								{size}px
							</DropdownMenuRadioItem>
						))}
					</DropdownMenuRadioGroup>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuGroup>
					<DropdownMenuLabel>Stroke width</DropdownMenuLabel>
					<DropdownMenuRadioGroup
						value={String(lucideStyle.strokeWidth)}
						onValueChange={(strokeWidth) =>
							setLucideStyle({ ...lucideStyle, strokeWidth: Number(strokeWidth) })
						}
					>
						{LUCIDE_STROKE_WIDTH_OPTIONS.map((strokeWidth) => (
							<DropdownMenuRadioItem key={strokeWidth} value={String(strokeWidth)}>
								{strokeWidth}
							</DropdownMenuRadioItem>
						))}
					</DropdownMenuRadioGroup>
				</DropdownMenuGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
