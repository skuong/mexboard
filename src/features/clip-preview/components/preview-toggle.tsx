import type { PropsWithChildren } from 'react';
import { Toggle } from '@/components/ui/toggle';

type PreviewToggleProps = PropsWithChildren<{
	label: string;
	pressed: boolean;
	onPressedChange: (pressed: boolean) => void;
}>;

/** An icon switch in the pane's header, such as Wrap lines. */
export function PreviewToggle({ label, pressed, onPressedChange, children }: PreviewToggleProps) {
	return (
		<Toggle
			aria-label={label}
			title={label}
			size="sm"
			pressed={pressed}
			onPressedChange={onPressedChange}
		>
			{children}
		</Toggle>
	);
}
