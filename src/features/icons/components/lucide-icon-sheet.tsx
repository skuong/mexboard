import { useMemo } from 'react';
import { CopyButtons, PasteButton } from '@/features/icons/components/icon-sheet-actions';
import { IconSheetFrame } from '@/features/icons/components/icon-sheet-frame';
import { LucideIconDetails } from '@/features/icons/components/lucide-icon-details';
import { LucideStyleSteps } from '@/features/icons/components/lucide-style-steps';
import { useSheetIconName } from '@/features/icons/hooks/use-sheet-icon-name';
import { getLucideCopyFormats } from '@/features/icons/lucide/lucide-copy-formats';
import { getLucideCatalog } from '@/features/icons/lucide/lucide-icon-catalog';
import { lucideIconToSvg } from '@/features/icons/lucide/lucide-snippets';
import { useIconPreferencesStore } from '@/features/icons/stores/icon-preferences-store';
import { useRecentIconsStore } from '@/features/icons/stores/recent-icons-store';
import { useSelectedIconStore } from '@/features/icons/stores/selected-icon-store';
import { pasteIntoPreviousApp } from '@/features/icons/utils/icon-clipboard';

/** The sheet a Lucide icon opens in: preview, size and stroke, paste and copy. */
export function LucideIconSheet() {
	const { isOpen, iconName } = useSheetIconName('lucide');
	const lucideStyle = useIconPreferencesStore((state) => state.lucideStyle);
	const addRecentIcon = useRecentIconsStore((state) => state.addRecentIcon);
	const closeIcon = useSelectedIconStore((state) => state.closeIcon);
	const icon = useMemo(
		() => getLucideCatalog().find((catalogIcon) => catalogIcon.componentName === iconName),
		[iconName],
	);

	const paste = async () => {
		if (!icon) return;
		if (await pasteIntoPreviousApp(lucideIconToSvg(icon.Component, lucideStyle))) {
			addRecentIcon('lucide', icon.componentName);
			closeIcon();
		}
	};

	return (
		<IconSheetFrame
			isOpen={isOpen && icon !== undefined}
			title={iconName ?? 'Icon'}
			onPaste={paste}
		>
			{icon && (
				<>
					<LucideIconDetails icon={icon} strokeWidth={lucideStyle.strokeWidth} />
					<LucideStyleSteps />
					<div className="mt-4.5 flex flex-col gap-2">
						<PasteButton onPaste={paste} />
						<CopyButtons
							formats={getLucideCopyFormats(icon, lucideStyle)}
							onCopied={() => addRecentIcon('lucide', icon.componentName)}
						/>
					</div>
				</>
			)}
		</IconSheetFrame>
	);
}
