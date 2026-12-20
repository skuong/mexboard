import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { usePublishDialogStore } from '../../stores/publish-dialog-store';
import { AudienceStep } from './audience-step';
import { CheckStep } from './check-step';
import { DetailsStep } from './details-step';
import { PublishDialogFooter } from './publish-dialog-footer';
import { PublishStepRail } from './publish-step-rail';

/** Publish to the slide library, in three steps: details, who sees it, and a last check. */
export function PublishDialog() {
	const isOpen = usePublishDialogStore((state) => state.fileName !== null);
	const closeDialog = usePublishDialogStore((state) => state.closeDialog);

	return (
		<Dialog open={isOpen} onOpenChange={(open) => !open && closeDialog()}>
			<DialogContent className="sm:max-w-2xl *:min-w-0">
				{isOpen && (
					<>
						<DialogHeader className="gap-3">
							<DialogTitle>Publish to the slide library</DialogTitle>
							<PublishStepRail />
						</DialogHeader>
						<CurrentStep />
						<PublishDialogFooter />
					</>
				)}
			</DialogContent>
		</Dialog>
	);
}

function CurrentStep() {
	const step = usePublishDialogStore((state) => state.step);
	if (step === 'details') return <DetailsStep />;
	if (step === 'audience') return <AudienceStep />;
	return <CheckStep />;
}
