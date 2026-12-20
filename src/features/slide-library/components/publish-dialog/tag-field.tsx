import { X } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { MAX_TAGS, normalizeTag } from '../../lib/public-name-rules';
import { usePublishDialogStore } from '../../stores/publish-dialog-store';

/** Up to five topic tags; Enter or a comma adds the typed one. */
export function TagField() {
	const tags = usePublishDialogStore((state) => state.form.tags);
	const updateForm = usePublishDialogStore((state) => state.updateForm);
	const [typed, setTyped] = useState('');
	const isFull = tags.length >= MAX_TAGS;

	const addTyped = () => {
		const tag = normalizeTag(typed);
		if (tag && !tags.includes(tag) && !isFull) updateForm({ tags: [...tags, tag] });
		setTyped('');
	};

	return (
		<Field>
			<FieldLabel htmlFor="publish-tags">Tags</FieldLabel>
			{tags.length > 0 && (
				<div className="flex flex-wrap gap-1.5">
					{tags.map((tag) => (
						<Badge key={tag} variant="secondary" className="gap-1 pr-1">
							{tag}
							<button
								type="button"
								aria-label={`Remove the tag ${tag}`}
								className="rounded-sm opacity-70 hover:opacity-100"
								onClick={() => updateForm({ tags: tags.filter((kept) => kept !== tag) })}
							>
								<X className="size-3" />
							</button>
						</Badge>
					))}
				</div>
			)}
			<Input
				id="publish-tags"
				value={typed}
				disabled={isFull}
				placeholder={isFull ? 'Five tags at most' : 'Add a tag, like science'}
				onChange={(event) => setTyped(event.target.value)}
				onBlur={addTyped}
				onKeyDown={(event) => {
					if (event.key !== 'Enter' && event.key !== ',') return;
					event.preventDefault();
					addTyped();
				}}
			/>
			<FieldDescription>One word each. They help people find the deck by topic.</FieldDescription>
		</Field>
	);
}
