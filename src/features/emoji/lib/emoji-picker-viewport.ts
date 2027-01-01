export function pickerViewportOf(element: Element | null): HTMLElement | null {
	return element?.closest('[frimousse-root]')?.querySelector('[frimousse-viewport]') ?? null;
}

const categorySectionsOf = (viewport: HTMLElement) =>
	Array.from(viewport.querySelectorAll<HTMLElement>('[frimousse-category]')).filter(
		(section) => !section.closest('[aria-hidden="true"]'),
	);

const distanceFromViewportTop = (viewport: HTMLElement, section: HTMLElement) =>
	section.getBoundingClientRect().top - viewport.getBoundingClientRect().top;

export function scrollToCategory(viewport: HTMLElement, position: number) {
	const section = categorySectionsOf(viewport)[position];
	if (!section) return;
	viewport.scrollTo({ top: viewport.scrollTop + distanceFromViewportTop(viewport, section) });
}

export function categoryPositionAtTop(viewport: HTMLElement): number {
	const sections = categorySectionsOf(viewport);
	const firstBelowTop = sections.findIndex(
		(section) => distanceFromViewportTop(viewport, section) > 1,
	);
	if (firstBelowTop === -1) return Math.max(sections.length - 1, 0);
	return Math.max(firstBelowTop - 1, 0);
}
