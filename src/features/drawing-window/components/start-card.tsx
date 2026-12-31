import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { useMutation, useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { useId, useState } from 'react';
import { commands } from '@/bindings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { StartFromTemplateButton } from '@/features/templates/components/start-from-template-button';
import { panelTransition } from '@/lib/motion-tokens';
import { firstFreeName } from '../lib/drawing-file-name';
import { newFileNameProblem } from '../lib/drawing-files';
import { applyStartChoice, type StartChoice } from '../lib/start-choices';
import { useDrawingWindowStore } from '../stores/drawing-window-store';
import { StartChoiceGrid } from './start-choice-grid';

type StartRequest = {
	choice: StartChoice;
	editor: ExcalidrawImperativeAPI;
	saveAs: (name: string) => Promise<string | null>;
};

const isTaken = async (fileName: string) => {
	const exists = await commands.drawingExists(fileName);
	return exists.status === 'ok' && exists.data;
};

/** A new drawing opens on this card: name it and pick what it starts as, or just start drawing. */
export function StartCard() {
	const api = usePresentationEditorStore((state) => state.api);
	const nameDrawing = useDrawingWindowStore((state) => state.actions?.nameDrawing);
	const close = () => useDrawingWindowStore.getState().setStartCardOpen(false);
	const { data: freeName = '' } = useQuery({
		queryKey: ['drawings', 'first-free-name'],
		queryFn: () => firstFreeName('Untitled drawing', isTaken),
		gcTime: 0,
	});
	/** What you typed; until you type, the first name no drawing has yet. */
	const [typedName, setTypedName] = useState<string | null>(null);
	const name = typedName ?? freeName;
	const nameInputId = useId();

	/** Resolves to what stopped the drawing from starting under that name, or null once it has. */
	const starting = useMutation({
		mutationFn: async ({ choice, editor, saveAs }: StartRequest) => {
			const nameProblem = await newFileNameProblem(name);
			if (nameProblem) return nameProblem;
			await applyStartChoice(editor, choice);
			return saveAs(name);
		},
		onSuccess: (problem) => {
			if (problem === null) close();
		},
	});
	const problem = starting.data ?? null;
	const start = (choice: StartChoice) => {
		if (api && nameDrawing && !starting.isPending)
			starting.mutate({ choice, editor: api, saveAs: nameDrawing });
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
					setTypedName(event.target.value);
					starting.reset();
				}}
				onKeyDown={(event) => event.key === 'Enter' && start('blank')}
			/>
			{problem && <p className="mt-1.5 text-sm text-destructive">{problem}</p>}
			<StartChoiceGrid disabled={starting.isPending} onPick={start} />
			<StartFromTemplateButton disabled={starting.isPending} />
			<div className="mt-4 flex items-center justify-between gap-3">
				<p className="text-xs text-muted-foreground">Named drawings are kept in Drawings.</p>
				<Button variant="ghost" size="sm" onClick={close}>
					Skip
				</Button>
			</div>
		</motion.div>
	);
}
