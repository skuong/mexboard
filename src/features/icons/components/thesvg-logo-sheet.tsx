import type { ThesvgIcon } from '@/bindings';
import { ThesvgLogoSheetBody } from '@/features/icons/components/thesvg-logo-sheet-body';
import { useSheetIconName } from '@/features/icons/hooks/use-sheet-icon-name';
import { useThesvgIcons } from '@/features/icons/thesvg/use-thesvg-icons';

export function ThesvgLogoSheet() {
	const { isOpen, iconName: slug } = useSheetIconName('thesvg');
	const { data: catalog } = useThesvgIcons();
	const icon = catalog?.find((catalogIcon: ThesvgIcon) => catalogIcon.slug === slug);

	if (!icon) return null;

	return <ThesvgLogoSheetBody key={icon.slug} icon={icon} isOpen={isOpen} />;
}
