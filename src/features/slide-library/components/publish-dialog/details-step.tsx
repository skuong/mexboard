import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { MAX_DESCRIPTION_LENGTH, MAX_TITLE_LENGTH } from '../../lib/public-name-rules';
import { usePublishDialogStore } from '../../stores/publish-dialog-store';
import { CoverPicker } from './cover-picker';
import { PublicNameFields } from './public-name-fields';
import { TagField } from './tag-field';

/** Step 1: the cover, title, description and tags people see in the library. */
export function DetailsStep() {
	const title = usePublishDialogStore((state) => state.form.title);
	const description = usePublishDialogStore((state) => state.form.description);
	const updateForm = usePublishDialogStore((state) => state.updateForm);

	return (
		<div className="grid gap-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
			<CoverPicker />
			<FieldGroup className="gap-4">
				<Field>
					<FieldLabel htmlFor="publish-title">Title</FieldLabel>
					<Input
						id="publish-title"
						value={title}
						maxLength={MAX_TITLE_LENGTH}
						onChange={(event) => updateForm({ title: event.target.value })}
					/>
				</Field>
				<Field>
					<FieldLabel htmlFor="publish-description">Description</FieldLabel>
					<Textarea
						id="publish-description"
						rows={3}
						value={description}
						maxLength={MAX_DESCRIPTION_LENGTH}
						placeholder="What the talk is about, and who it's for"
						onChange={(event) => updateForm({ description: event.target.value })}
					/>
				</Field>
				<TagField />
				<PublicNameFields />
			</FieldGroup>
		</div>
	);
}
