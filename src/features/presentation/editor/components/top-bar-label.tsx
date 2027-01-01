import type { ReactNode } from 'react';

export function TopBarLabel({ children }: { children: ReactNode }) {
	return <span className="@max-[71rem]/canvas:sr-only">{children}</span>;
}
