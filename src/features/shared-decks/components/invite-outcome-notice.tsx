import type { InviteResult } from '@/bindings';
import { Button } from '@/components/ui/button';
import { ConfirmEmailForm } from '@/features/email-proof/components/confirm-email-form';

type InviteOutcomeNoticeProps = {
	result: InviteResult;
	isInviting: boolean;
	onInviteAgain: () => void;
};

/** Shown when people were added without an email, with what the sharer can do about it. */
export function InviteOutcomeNotice({
	result,
	isInviting,
	onInviteAgain,
}: InviteOutcomeNoticeProps) {
	const people = result.notEmailed.join(', ');

	switch (result.reason) {
		case null:
			return null;
		case 'unconfirmed-address':
			return (
				<ConfirmEmailForm
					reason="Confirm your own email first, so people know the invite is from you."
					onConfirmed={onInviteAgain}
				/>
			);
		case 'daily-limit':
			return (
				<p className="text-sm" role="status">
					You've sent all of today's invites, so {people} got no email. They have access. Tell them
					yourself, or invite them again tomorrow.
				</p>
			);
		case 'mail-failed':
			return (
				<div className="flex items-center gap-3 text-sm" role="alert">
					<p className="flex-1">
						{people} got no email, because it couldn't be sent. They have access.
					</p>
					<Button size="sm" variant="outline" disabled={isInviting} onClick={onInviteAgain}>
						{isInviting ? 'Sending…' : 'Send again'}
					</Button>
				</div>
			);
	}
}
