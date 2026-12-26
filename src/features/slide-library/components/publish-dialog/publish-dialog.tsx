import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { usePublishDialogStore } from '../../stores/publish-dialog-store';
import { AudienceStep } from './audience-step';
import { CheckStep } from './check-step';
import { DetailsStep } from './details-step';
import { PublishDialogFooter } from './publish-dialog-footer';
import { PublishStepRail } from './publish-step-rail';

export function PublishDialog() {
	const isOpen = usePublishDialogStore((state) => state.fileName !== null);
	const closeDialog = usePublishDialogStore((state) => state.closeDialog);

	return (
		<Dialog open={isOpen} onOpenChange={(open) => !open && closeDialog()}>
			<DialogContent className="flex h-[min(40rem,calc(100vh-3rem))] w-[calc(100vw-3rem)] max-w-4xl flex-col gap-5">
				{isOpen && (
					<>
						<DialogHeader className="gap-3">
							<DialogTitle>Publish to the slide library</DialogTitle>
							<PublishStepRail />
						</DialogHeader>
						<div className="-mx-5 -my-1 min-h-0 flex-1 overflow-y-auto px-5 py-1">
							<CurrentStep />
						</div>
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
