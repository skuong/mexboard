import { EMPTY_PUBLISH_FORM, type PublishForm } from '../stores/publish-dialog-store';
import type { OwnedPublicDeck } from './slide-library-api';

/**
 * The form the dialog opens with: the drawing's title for a first publish,
 * or the deck's current settings for a new version. The rules box always
 * starts unticked, so each version is checked again.
 */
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
