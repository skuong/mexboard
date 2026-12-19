import { useEffect, useRef } from 'react';
import type { ExportScene } from '../lib/export-scene';
import { renderPageSvg } from '../lib/render-page';
import type { ExportBackground } from '../model/export-options';
import type { ExportPage } from '../model/export-pages';

/** Draws a page as SVG into the returned element, again whenever the page or background changes. */
export function usePageSvg(
	scene: ExportScene | null,
	page: ExportPage | undefined,
	background: ExportBackground,
) {
	const container = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!scene || !page) {
			container.current?.replaceChildren();
			return;
		}
		let current = true;
		renderPageSvg(scene, page, background)
			.then((svg) => {
				if (!current || !container.current) return;
				svg.setAttribute('width', '100%');
				svg.setAttribute('height', '100%');
				container.current.replaceChildren(svg);
			})
			.catch((error) => console.error('Could not draw the export preview', error));
		return () => {
			current = false;
		};
	}, [scene, page, background]);

	return container;
}
