import { CircleCheck, LoaderCircle } from 'lucide-react';
import type { GlobalShortcutAction } from '@/bindings';
import { usePressedShortcutsStore } from '@/features/first-run/stores/pressed-shortcuts-store';
import { cn } from '@/lib/utils';

/** Waits for the shortcut to reach Mexboard, which is the only proof that it works. */
export function PressStatus({ action, keys }: { action: GlobalShortcutAction; keys: string }) {
	const isPressed = usePressedShortcutsStore((state) => state.pressed.includes(action));

	return (
		<div
			role="status"
			className={cn(
				'flex items-center gap-2.5 rounded-2xl p-3 text-sm',
				isPressed
					? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
					: 'bg-muted text-muted-foreground',
			)}
		>
			{isPressed ? (
				<CircleCheck className="size-4.5 shrink-0" />
			) : (
				<LoaderCircle className="size-4.5 shrink-0 animate-spin" />
			)}
			<div className="flex flex-col">
				<span className="font-medium">{isPressed ? 'It works' : 'Waiting for your shortcut'}</span>
				<span className="text-xs opacity-85">
					{isPressed
						? `Press ${keys} whenever you need it.`
						: `Press ${keys} now and Mexboard will check that it works.`}
				</span>
			</div>
		</div>
	);
}
