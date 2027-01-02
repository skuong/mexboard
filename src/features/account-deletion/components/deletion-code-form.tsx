import { type FormEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
	CODE_LENGTH,
	SixDigitCodeInput,
} from '@/features/email-proof/components/six-digit-code-input';
import type { AccountDeletion } from '../hooks/use-account-deletion';

type DeletionCodeFormProps = { deletion: AccountDeletion; email: string | undefined };

export function DeletionCodeForm({
	deletion: { emailCode, deleteAccount },
	email,
}: DeletionCodeFormProps) {
	const [code, setCode] = useState('');

	const submitCode = (event: FormEvent) => {
		event.preventDefault();
		deleteAccount.mutate(code);
	};
	const sendNewCode = () => {
		setCode('');
		deleteAccount.reset();
		emailCode.mutate();
	};

	return (
		<form onSubmit={submitCode} className="flex flex-col items-start gap-3 px-1">
			<p className="text-sm text-muted-foreground">
				Type the code we sent to {email}. Deleting starts at once and can't be undone.
			</p>
			<SixDigitCodeInput code={code} onCodeChange={setCode} />
			<div className="flex flex-wrap gap-2">
				<Button
					type="submit"
					variant="destructive"
					className="cursor-pointer"
					disabled={code.length !== CODE_LENGTH || deleteAccount.isPending}
				>
					{deleteAccount.isPending ? 'Deleting…' : 'Delete my account'}
				</Button>
				<Button
					type="button"
					variant="ghost"
					className="cursor-pointer"
					disabled={deleteAccount.isPending}
					onClick={sendNewCode}
				>
					Send a new code
				</Button>
			</div>
		</form>
	);
}
