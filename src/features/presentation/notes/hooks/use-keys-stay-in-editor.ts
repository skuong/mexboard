import { type RefObject, useEffect } from 'react';

const EVENTS_KEPT_IN_EDITOR = ['keydown', 'keyup', 'copy', 'cut', 'paste'] as const;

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
