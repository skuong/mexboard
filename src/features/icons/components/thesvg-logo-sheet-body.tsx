import { useState } from 'react';
import type { ThesvgIcon } from '@/bindings';
import { CopyButtons, PasteButton } from '@/features/icons/components/icon-sheet-actions';
import { IconSheetFrame } from '@/features/icons/components/icon-sheet-frame';
import { ThesvgLicenseLine } from '@/features/icons/components/thesvg-license-line';
import { ThesvgLogoDetails } from '@/features/icons/components/thesvg-logo-details';
import { ThesvgVariantPicker } from '@/features/icons/components/thesvg-variant-picker';
import { useIconTheme } from '@/features/icons/hooks/use-icon-theme';
import { useRecentIconsStore } from '@/features/icons/stores/recent-icons-store';
import { useSelectedIconStore } from '@/features/icons/stores/selected-icon-store';
import { getThemeVariant } from '@/features/icons/thesvg/thesvg-backdrop';
import { getThesvgCopyFormats } from '@/features/icons/thesvg/thesvg-copy-formats';
import { fetchThesvgIconSvg } from '@/features/icons/thesvg/use-thesvg-icons';
import { pasteIntoPreviousApp } from '@/features/icons/utils/icon-clipboard';

type ThesvgLogoSheetBodyProps = { icon: ThesvgIcon; isOpen: boolean };

export function ThesvgLogoSheetBody({ icon, isOpen }: ThesvgLogoSheetBodyProps) {
	const theme = useIconTheme();
	const [variant, setVariant] = useState(() => getThemeVariant(icon.variants, theme));
	const addRecentIcon = useRecentIconsStore((state) => state.addRecentIcon);
	const closeIcon = useSelectedIconStore((state) => state.closeIcon);

	const paste = async () => {
		try {
			if (await pasteIntoPreviousApp(await fetchThesvgIconSvg(icon.slug, variant))) {
				addRecentIcon('thesvg', icon.slug);
				closeIcon();
			}
		} catch (error) {
			console.error(`Couldn't paste the ${icon.title} logo`, error);
		}
	};

	return (
		<IconSheetFrame isOpen={isOpen} title={icon.title} onPaste={paste}>
			<ThesvgLogoDetails icon={icon} variant={variant} />
			<ThesvgVariantPicker icon={icon} value={variant} onChange={setVariant} />
			<div className="mt-4.5 flex flex-col gap-2">
				<PasteButton onPaste={paste} />
				<CopyButtons
					formats={getThesvgCopyFormats(icon, variant)}
					onCopied={() => addRecentIcon('thesvg', icon.slug)}
				/>
			</div>
			<ThesvgLicenseLine icon={icon} />
		</IconSheetFrame>
	);
}
