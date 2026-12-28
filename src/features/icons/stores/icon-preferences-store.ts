import { create } from 'zustand';
import type { IconProviderId } from '@/features/icons/icon-provider';
import {
	DEFAULT_LUCIDE_ICON_STYLE,
	type LucideIconStyle,
} from '@/features/icons/lucide/lucide-icon-style';
import { readIconSetting, saveIconSetting } from '@/features/icons/stores/settings-file';

const PREFERENCES_SETTING_KEY = 'iconTabPreferences';

type IconPreferences = {
	provider: IconProviderId;
	lucideStyle: LucideIconStyle;
	/** Show theSVG logos whose license is brand-only, copyleft or unknown. */
	showRestrictedLogos: boolean;
};

type IconPreferencesState = IconPreferences & {
	/** False until the saved preferences have been read, so the tab doesn't flash the defaults. */
	hasLoadedSavedPreferences: boolean;
	loadSavedPreferences: () => Promise<void>;
	setProvider: (provider: IconProviderId) => void;
	setLucideStyle: (style: LucideIconStyle) => void;
	setShowRestrictedLogos: (show: boolean) => void;
};

const DEFAULT_PREFERENCES: IconPreferences = {
	provider: 'lucide',
	lucideStyle: DEFAULT_LUCIDE_ICON_STYLE,
	showRestrictedLogos: false,
};

export const useIconPreferencesStore = create<IconPreferencesState>()((set, get) => {
	const update = (change: Partial<IconPreferences>) => {
		set(change);
		const { provider, lucideStyle, showRestrictedLogos } = get();
		saveIconSetting(PREFERENCES_SETTING_KEY, { provider, lucideStyle, showRestrictedLogos });
	};

	return {
		...DEFAULT_PREFERENCES,
		hasLoadedSavedPreferences: false,

		loadSavedPreferences: async () => {
			// Later visits keep what is in memory, which is never older than the file.
			if (get().hasLoadedSavedPreferences) return;
			try {
				set(parsePreferences(await readIconSetting(PREFERENCES_SETTING_KEY)));
			} catch {
				// Keep the defaults if the settings file can't be read.
			} finally {
				set({ hasLoadedSavedPreferences: true });
			}
		},
		setProvider: (provider) => update({ provider }),
		setLucideStyle: (lucideStyle) => update({ lucideStyle }),
		setShowRestrictedLogos: (showRestrictedLogos) => update({ showRestrictedLogos }),
	};
});

/** Whether the person chose to see logos with restricted licenses, as saved now. */
export async function areRestrictedLogosShown(): Promise<boolean> {
	return parsePreferences(await readIconSetting(PREFERENCES_SETTING_KEY)).showRestrictedLogos;
}

/** Saved settings come from disk, so check each field instead of trusting the shape. */
function parsePreferences(saved: unknown): IconPreferences {
	if (typeof saved !== 'object' || saved === null) return DEFAULT_PREFERENCES;
	const { provider, lucideStyle, showRestrictedLogos } = saved as Record<string, unknown>;
	const style = (
		typeof lucideStyle === 'object' && lucideStyle !== null ? lucideStyle : {}
	) as Record<string, unknown>;

	return {
		provider: provider === 'thesvg' ? 'thesvg' : 'lucide',
		lucideStyle: {
			size: typeof style.size === 'number' ? style.size : DEFAULT_LUCIDE_ICON_STYLE.size,
			strokeWidth:
				typeof style.strokeWidth === 'number'
					? style.strokeWidth
					: DEFAULT_LUCIDE_ICON_STYLE.strokeWidth,
		},
		showRestrictedLogos: showRestrictedLogos === true,
	};
}
