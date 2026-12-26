import { Mail } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { useStoredSetting } from '@/features/preferences/hooks/use-stored-setting';
import { useInvitePeople } from '../hooks/use-invite-people';
import { useShareDialogFileName } from '../hooks/use-share-dialog-file-name';
import { parseEmails } from '../lib/parse-emails';
import type { GrantableRole } from '../lib/share-roles';
import { showSlidesInInvitesSetting } from '../settings/show-slides-in-invites-setting';
import { InviteEmailPreview } from './invite-email-preview';
import { InviteOutcomeNotice } from './invite-outcome-notice';
import { RoleMenu } from './role-menu';

/** Adds people by email, showing what they'll be emailed before anything is sent. */
export function ShareInviteForm() {
	const invite = useInvitePeople(useShareDialogFileName());
	const { value: showsSlides } = useStoredSetting(showSlidesInInvitesSetting);
	const [input, setInput] = useState('');
	const [role, setRole] = useState<GrantableRole>('view');
	const [problem, setProblem] = useState<string | null>(null);

	const { emails, invalid } = parseEmails(input);

	const submit = () => {
		if (showsSlides === undefined || invite.isPending) return;
		if (invalid.length > 0) return setProblem(`Check ${invalid.join(', ')}: that isn't an email.`);
		if (emails.length === 0) return setProblem('Enter an email to share with.');
		setProblem(null);
		invite.mutate({ emails, role, showsSlides }, { onSuccess: () => setInput('') });
	};

	const error = problem ?? invite.error?.message;
	return (
		<div className="flex flex-col gap-2">
			<div className="flex gap-2">
				<InputGroup>
					<InputGroupAddon>
						<Mail className="size-4" />
					</InputGroupAddon>
					<InputGroupInput
						value={input}
						placeholder="Add people by email"
						aria-label="Emails to share with"
						onChange={(event) => setInput(event.target.value)}
						onKeyDown={(event) => {
							if (event.key === 'Enter') submit();
						}}
					/>
				</InputGroup>
				<RoleMenu role={role} onChange={setRole} />
				<Button disabled={invite.isPending} onClick={submit}>
					{invite.isPending ? 'Sharing…' : 'Invite'}
				</Button>
			</div>
			{error && <p className="text-sm text-destructive">{error}</p>}
			{emails.length > 0 && <InviteEmailPreview />}
			{invite.data && (
				<InviteOutcomeNotice
					result={invite.data}
					isInviting={invite.isPending}
					onInviteAgain={() => invite.mutate(invite.variables)}
				/>
			)}
		</div>
	);
}
