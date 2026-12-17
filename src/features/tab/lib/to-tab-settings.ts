import { ALWAYS_ON_TAB, TAB_CATALOG, type TabValue } from '@/features/tab/lib/tab-catalog';

export type TabSetting = { value: TabValue; isShown: boolean };

/**
 * Every tab, from the tabs the user shows: those first in their order, then
 * the hidden ones in catalog order. The always-on tab is shown even if missing.
 */
export function toTabSettings(shownTabs: TabValue[]): TabSetting[] {
	const orderedShown = [...new Set<TabValue>([...shownTabs, ALWAYS_ON_TAB])];
	const hidden = TAB_CATALOG.map((tab) => tab.value).filter(
		(value) => !orderedShown.includes(value),
	);
	return [
		...orderedShown.map((value) => ({ value, isShown: true })),
		...hidden.map((value) => ({ value, isShown: false })),
	];
}
