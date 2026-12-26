import type { ReactNode } from 'react';

/** On a narrow canvas only the icons show, so every button still fits. */
export function TopBarLabel({ children }: { children: ReactNode }) {
	return <span className="@max-[71rem]/canvas:sr-only">{children}</span>;
}
