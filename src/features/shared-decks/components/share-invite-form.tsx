import { Mail } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { useShareActions } from '../hooks/use-share-actions';
import { useShareDialogFileName } from '../hooks/use-share-dialog-file-name';
import { parseEmails } from '../lib/parse-emails';
import type { GrantableRole } from '../lib/share-roles';
import { RoleMenu } from './role-menu';

/** Adds people by email with the role picked beside the box. */
export function ShareInviteForm() {
	const { invite } = useShareActions(useShareDialogFileName());
	const [input, setInput] = useState('');
	const [role, setRole] = useState<GrantableRole>('view');
	const [problem, setProblem] = useState<string | null>(null);

	const submit = () => {
		const { emails, invalid } = parseEmails(input);
		if (invalid.length > 0) return setProblem(`Check ${invalid.join(', ')}: that isn't an email.`);
		if (emails.length === 0) return setProblem('Enter an email to share with.');
		setProblem(null);
		invite.mutate({ emails, role }, { onSuccess: () => setInput('') });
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
		</div>
	);
}
