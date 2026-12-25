import { type RefObject, useLayoutEffect, useState } from 'react';

/** The element's content width (inside its padding), kept up to date as it resizes. */
export function useElementWidth(ref: RefObject<HTMLElement | null>) {
	const [width, setWidth] = useState(0);

	useLayoutEffect(() => {
		const element = ref.current;
		if (!element) return;
		const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
		observer.observe(element);
		return () => observer.disconnect();
	}, [ref]);

	return width;
}
