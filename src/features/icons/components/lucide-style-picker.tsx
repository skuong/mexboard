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
import { useIconPreferencesStore } from '@/features/icons/stores/icon-preferences-store';

const SIZE_OPTIONS = [16, 20, 24, 32, 48];
const STROKE_WIDTH_OPTIONS = [1, 1.5, 2, 2.5, 3];

/** Chooses the size and stroke width used when Lucide icons are pasted or copied. */
export function LucideStylePicker() {
	const lucideStyle = useIconPreferencesStore((state) => state.lucideStyle);
	const setLucideStyle = useIconPreferencesStore((state) => state.setLucideStyle);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button variant="ghost" size="sm" className="cursor-pointer text-muted-foreground">
						<SlidersHorizontal className="size-4" />
						{lucideStyle.size}px · stroke {lucideStyle.strokeWidth}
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
						{SIZE_OPTIONS.map((size) => (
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
						{STROKE_WIDTH_OPTIONS.map((strokeWidth) => (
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
