import { motion } from 'motion/react';
import { useEffect, useId, useState } from 'react';
import { commands } from '@/bindings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { panelTransition } from '@/lib/motion-tokens';
import { firstFreeName } from '../lib/drawing-file-name';
import { newFileNameProblem } from '../lib/drawing-files';
import { applyStartChoice, type StartChoice } from '../lib/start-choices';
import { useDrawingWindowStore } from '../stores/drawing-window-store';
import { StartChoiceGrid } from './start-choice-grid';

const isTaken = async (fileName: string) => {
	const exists = await commands.drawingExists(fileName);
	return exists.status === 'ok' && exists.data;
};

/** A new drawing opens on this card: name it and pick what it starts as, or just start drawing. */
export function StartCard() {
	const api = usePresentationEditorStore((state) => state.api);
	const nameDrawing = useDrawingWindowStore((state) => state.actions?.nameDrawing);
	const close = () => useDrawingWindowStore.getState().setStartCardOpen(false);
	const [name, setName] = useState('');
	const [problem, setProblem] = useState<string | null>(null);
	const [busy, setBusy] = useState(false);
	const nameInputId = useId();

	useEffect(() => {
		void firstFreeName('Untitled drawing', isTaken).then(setName);
	}, []);

	const start = async (choice: StartChoice) => {
		if (!api || !nameDrawing || busy) return;
		setBusy(true);
		const nameProblem = await newFileNameProblem(name);
		if (!nameProblem) await applyStartChoice(api, choice);
		const saveProblem = nameProblem ?? (await nameDrawing(name));
		setBusy(false);
		if (saveProblem) setProblem(saveProblem);
		else close();
	};

	return (
		<motion.div
			role="dialog"
			aria-label="Start a new drawing"
			className="pointer-events-auto w-[min(34rem,calc(100vw-2rem))] rounded-2xl border bg-popover p-5 text-popover-foreground shadow-xl"
			initial={{ opacity: 0, y: 10, scale: 0.98 }}
			animate={{ opacity: 1, y: 0, scale: 1 }}
			exit={{ opacity: 0, y: 6, scale: 0.98 }}
			transition={panelTransition}
			onKeyDown={(event) => event.key === 'Escape' && close()}
		>
			<label htmlFor={nameInputId} className="text-xs font-medium text-muted-foreground">
				Name
			</label>
			<Input
				id={nameInputId}
				className="mt-1.5"
				autoFocus
				value={name}
				aria-invalid={problem !== null}
				onChange={(event) => {
					setName(event.target.value);
					setProblem(null);
				}}
				onKeyDown={(event) => event.key === 'Enter' && void start('blank')}
			/>
			{problem && <p className="mt-1.5 text-sm text-destructive">{problem}</p>}
			<StartChoiceGrid disabled={busy} onPick={(choice) => void start(choice)} />
			<div className="mt-4 flex items-center justify-between gap-3">
				<p className="text-xs text-muted-foreground">Once named, it saves to Drawings as you go.</p>
				<Button variant="ghost" size="sm" onClick={close}>
					Skip
				</Button>
			</div>
		</motion.div>
	);
}
