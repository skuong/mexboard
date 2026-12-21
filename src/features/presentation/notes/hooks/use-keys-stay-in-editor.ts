import { type RefObject, useEffect } from 'react';

const EVENTS_KEPT_IN_EDITOR = ['keydown', 'keyup', 'copy', 'cut', 'paste'] as const;

/**
 * The drawing listens for keys and clipboard events on the whole page, and
 * only leaves text boxes and inputs alone, not editors like this one. Without
 * this, typing "r" would pick the rectangle tool, Delete would remove shapes
 * and Ctrl+Z would undo the drawing instead of the typing.
 */
export function useKeysStayInEditor(ref: RefObject<HTMLElement | null>) {
	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		const stop = (event: Event) => event.stopPropagation();
		for (const name of EVENTS_KEPT_IN_EDITOR) element.addEventListener(name, stop);
		return () => {
			for (const name of EVENTS_KEPT_IN_EDITOR) element.removeEventListener(name, stop);
		};
	}, [ref]);
}
