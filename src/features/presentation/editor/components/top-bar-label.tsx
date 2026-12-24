import type { ReactNode } from 'react';

/**
 * A button's words in the bar above the canvas. They give way to the icon
 * alone when the bar is narrow, so every button and Library still fit, and
 * screen readers keep the words.
 */
export function TopBarLabel({ children }: { children: ReactNode }) {
	return <span className="@max-[71rem]/canvas:sr-only">{children}</span>;
}
