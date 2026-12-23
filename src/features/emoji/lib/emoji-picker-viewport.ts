/** The picker's scrolling list, found from any element inside the picker. */
export function pickerViewportOf(element: Element | null): HTMLElement | null {
	return element?.closest('[frimousse-root]')?.querySelector('[frimousse-viewport]') ?? null;
}

/**
 * One element per listed group. The picker keeps them all in the page, even
 * when scrolled away, plus a hidden one it measures header heights with.
 */
const categorySectionsOf = (viewport: HTMLElement) =>
	Array.from(viewport.querySelectorAll<HTMLElement>('[frimousse-category]')).filter(
		(section) => !section.closest('[aria-hidden="true"]'),
	);

const distanceFromViewportTop = (viewport: HTMLElement, section: HTMLElement) =>
	section.getBoundingClientRect().top - viewport.getBoundingClientRect().top;

/** Scrolls the list so the group at `position` (0 is the first group) starts at the top. */
export function scrollToCategory(viewport: HTMLElement, position: number) {
	const section = categorySectionsOf(viewport)[position];
	if (!section) return;
	viewport.scrollTo({ top: viewport.scrollTop + distanceFromViewportTop(viewport, section) });
}

/** The position of the group showing at the top of the list. */
export function categoryPositionAtTop(viewport: HTMLElement): number {
	const sections = categorySectionsOf(viewport);
	const firstBelowTop = sections.findIndex(
		(section) => distanceFromViewportTop(viewport, section) > 1,
	);
	if (firstBelowTop === -1) return Math.max(sections.length - 1, 0);
	return Math.max(firstBelowTop - 1, 0);
}
