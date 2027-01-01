import { EMPTY_PUBLISH_FORM, type PublishForm } from '../stores/publish-dialog-store';
import type { OwnedPublicDeck } from './slide-library-api';

export function publishFormFor(drawingTitle: string, deck: OwnedPublicDeck | null): PublishForm {
	if (!deck) return { ...EMPTY_PUBLISH_FORM, title: drawingTitle };
	return {
		...EMPTY_PUBLISH_FORM,
		title: deck.title,
		description: deck.description,
		tags: deck.tags,
		visibility: deck.visibility,
		allowCopy: deck.allowCopy,
		includeNotes: deck.includeNotes,
	};
}
