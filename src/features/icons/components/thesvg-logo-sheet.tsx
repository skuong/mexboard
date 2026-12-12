import type { ThesvgIcon } from '@/bindings';
import { ThesvgLogoSheetBody } from '@/features/icons/components/thesvg-logo-sheet-body';
import { useSheetIconName } from '@/features/icons/hooks/use-sheet-icon-name';
import { useThesvgIcons } from '@/features/icons/thesvg/use-thesvg-icons';

/** The sheet a theSVG logo opens in: its versions, paste and copy, and its license. */
export function ThesvgLogoSheet() {
	const { isOpen, iconName: slug } = useSheetIconName('thesvg');
	const { data: catalog } = useThesvgIcons();
	const icon = catalog?.find((catalogIcon: ThesvgIcon) => catalogIcon.slug === slug);

	if (!icon) return null;

	// Keyed by slug so the chosen version starts fresh for each logo.
	return <ThesvgLogoSheetBody key={icon.slug} icon={icon} isOpen={isOpen} />;
}
