import { Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { useDetailsProblem } from '../../hooks/use-details-problem';
import { usePublishDrawing } from '../../hooks/use-publish-drawing';
import { PUBLISH_STEPS, usePublishDialogStore } from '../../stores/publish-dialog-store';

/** Back and Next between the steps, and Publish on the last one. */
export function PublishDialogFooter() {
	const step = usePublishDialogStore((state) => state.step);
	const goToStep = usePublishDialogStore((state) => state.goToStep);
	const closeDialog = usePublishDialogStore((state) => state.closeDialog);
	const index = PUBLISH_STEPS.indexOf(step);
	const previousStep = PUBLISH_STEPS[index - 1];
	const nextStep = PUBLISH_STEPS[index + 1];
	const detailsProblem = useDetailsProblem();
	const blockingProblem = step === 'details' ? detailsProblem : null;

	return (
		<DialogFooter className="items-center sm:justify-start">
			<span className="mr-auto text-sm text-muted-foreground">
				{blockingProblem ?? `${index + 1} of ${PUBLISH_STEPS.length}`}
			</span>
			{previousStep ? (
				<Button variant="ghost" onClick={() => goToStep(previousStep)}>
					Back
				</Button>
			) : (
				<Button variant="ghost" onClick={closeDialog}>
					Cancel
				</Button>
			)}
			{nextStep ? (
				<Button disabled={blockingProblem !== null} onClick={() => goToStep(nextStep)}>
					Next
				</Button>
			) : (
				<PublishButton />
			)}
		</DialogFooter>
	);
}

/** Waits for the rules box, and for details that a jump straight to this step skipped. */
function PublishButton() {
	const canPublish = useDetailsProblem() === null;
	const accepted = usePublishDialogStore((state) => state.form.acceptedLibraryRules);
	const publish = usePublishDrawing();

	return (
		<div className="flex items-center gap-3">
			{publish.error && <span className="text-sm text-destructive">{publish.error.message}</span>}
			<Button
				disabled={!accepted || !canPublish || publish.isPending}
				onClick={() => publish.mutate()}
			>
				<Globe data-icon="inline-start" />
				{publish.isPending ? 'Publishing…' : 'Publish'}
			</Button>
		</div>
	);
}
