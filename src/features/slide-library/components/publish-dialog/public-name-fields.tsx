import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
	InputGroupText,
} from '@/components/ui/input-group';
import { usePublicProfile } from '../../hooks/use-public-profile';
import { handleProblem } from '../../lib/public-name-rules';
import { usePublishDialogStore } from '../../stores/publish-dialog-store';

/** The public name and handle, asked only before someone's first publish. */
export function PublicNameFields() {
	const { data: profile, isPending } = usePublicProfile();
	const handle = usePublishDialogStore((state) => state.form.handle);
	const displayName = usePublishDialogStore((state) => state.form.displayName);
	const updateForm = usePublishDialogStore((state) => state.updateForm);

	if (isPending || profile) return null;
	const problem = handle ? handleProblem(handle) : null;

	return (
		<>
			<Field data-invalid={problem !== null}>
				<FieldLabel htmlFor="publish-handle">Your public handle</FieldLabel>
				<InputGroup>
					<InputGroupAddon>
						<InputGroupText>mexboard.com/@</InputGroupText>
					</InputGroupAddon>
					<InputGroupInput
						id="publish-handle"
						value={handle}
						aria-invalid={problem !== null}
						onChange={(event) => updateForm({ handle: event.target.value.trim().toLowerCase() })}
					/>
				</InputGroup>
				{problem ? (
					<FieldError>{problem}</FieldError>
				) : (
					<FieldDescription>Asked once, the first time you publish.</FieldDescription>
				)}
			</Field>
			<Field>
				<FieldLabel htmlFor="publish-display-name">Name shown on your decks</FieldLabel>
				<Input
					id="publish-display-name"
					value={displayName}
					maxLength={60}
					onChange={(event) => updateForm({ displayName: event.target.value })}
				/>
			</Field>
		</>
	);
}
