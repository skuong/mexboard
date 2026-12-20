import { Globe, Link, ShieldCheck } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FieldGroup, FieldLegend, FieldSet } from '@/components/ui/field';
import type { DeckVisibility } from '../../lib/slide-library-api';
import { usePublishDialogStore } from '../../stores/publish-dialog-store';
import { AudienceSwitch } from './audience-switch';
import { VisibilityChoice } from './visibility-choice';

/** Step 2: who can find the deck, and what people can do with it. */
export function AudienceStep() {
	const visibility = usePublishDialogStore((state) => state.form.visibility);
	const allowCopy = usePublishDialogStore((state) => state.form.allowCopy);
	const includeNotes = usePublishDialogStore((state) => state.form.includeNotes);
	const updateForm = usePublishDialogStore((state) => state.updateForm);
	const chooseVisibility = (choice: DeckVisibility) => updateForm({ visibility: choice });

	return (
		<FieldGroup className="gap-4">
			<FieldSet className="gap-2">
				<FieldLegend variant="label">Who can find it</FieldLegend>
				<div className="grid gap-2 sm:grid-cols-2">
					<VisibilityChoice
						icon={<Globe />}
						title="Slide library"
						detail="Listed and searchable on mexboard.com"
						isChosen={visibility === 'listed'}
						onChoose={() => chooseVisibility('listed')}
					/>
					<VisibilityChoice
						icon={<Link />}
						title="Only with the link"
						detail="Not listed or searched"
						isChosen={visibility === 'unlisted'}
						onChoose={() => chooseVisibility('unlisted')}
					/>
				</div>
			</FieldSet>
			<AudienceSwitch
				id="publish-allow-copy"
				title="Allow copies"
				detail="Signed-in people can save an editable copy in Mexboard"
				checked={allowCopy}
				onCheckedChange={(checked) => updateForm({ allowCopy: checked })}
			/>
			<AudienceSwitch
				id="publish-include-notes"
				title="Include speaker notes"
				detail="Notes show beside each slide, and stay in copies"
				checked={includeNotes}
				onCheckedChange={(checked) => updateForm({ includeNotes: checked })}
			/>
			<Alert>
				<ShieldCheck />
				<AlertDescription>
					Slides go up as pictures. The drawing file goes up only when copies are on.
				</AlertDescription>
			</Alert>
		</FieldGroup>
	);
}
