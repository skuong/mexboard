import type { ReactNode } from 'react';
import { CopyableCommand } from '@/features/preferences/components/copyable-command';

type Step = { id: string; content: ReactNode };

/** How to add the shortcut in the desktop's own settings, where Mexboard can't do it. */
export function ManualShortcutSteps({
	command,
	settingsPath,
}: {
	command: string;
	settingsPath: string;
}) {
	const steps: Step[] = [
		{
			id: 'open',
			content: (
				<>
					Open <b>{settingsPath}</b>
				</>
			),
		},
		{
			id: 'add',
			content: (
				<>
					Add a shortcut with this command
					<div className="mt-2">
						<CopyableCommand command={command} />
					</div>
				</>
			),
		},
		{ id: 'press', content: 'Pick the keys you want, then press them here' },
	];

	return (
		<ol className="flex flex-col divide-y rounded-2xl border">
			{steps.map((step, index) => (
				<li key={step.id} className="flex gap-2.5 p-3 text-sm">
					<span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-xs">
						{index + 1}
					</span>
					<div className="min-w-0 flex-1">{step.content}</div>
				</li>
			))}
		</ol>
	);
}
