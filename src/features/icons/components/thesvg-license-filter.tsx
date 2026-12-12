import { ListFilter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useIconPreferencesStore } from '@/features/icons/stores/icon-preferences-store';

/** Hides or shows logos whose license is brand-only, copyleft or unknown. */
export function ThesvgLicenseFilter() {
	const showRestrictedLogos = useIconPreferencesStore((state) => state.showRestrictedLogos);
	const setShowRestrictedLogos = useIconPreferencesStore((state) => state.setShowRestrictedLogos);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						variant="outline"
						size="xs"
						className="cursor-pointer font-normal text-muted-foreground"
					>
						<ListFilter className="size-3.5" />
						Licenses
					</Button>
				}
			/>
			<DropdownMenuContent align="end" className="max-w-64">
				<DropdownMenuCheckboxItem
					checked={showRestrictedLogos}
					onCheckedChange={setShowRestrictedLogos}
				>
					Show logos with brand-only or unclear licenses
				</DropdownMenuCheckboxItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
