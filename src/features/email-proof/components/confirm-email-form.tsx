import { type FormEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useEmailProof } from '../hooks/use-email-proof';

const CODE_LENGTH = 6;

/** Codes are often pasted with a space or the words around them. */
const digitsOf = (text: string) => text.replace(/\D/g, '').slice(0, CODE_LENGTH);

type ConfirmEmailFormProps = {
	/** Why this is asked, in one sentence. */
	reason: string;
	onConfirmed: () => void;
};

/** Emails a code to the account's address, then takes the code. */
export function ConfirmEmailForm({ reason, onConfirmed }: ConfirmEmailFormProps) {
	const [code, setCode] = useState('');
	const { sendCode, confirmCode } = useEmailProof(onConfirmed);
	const error = confirmCode.error ?? sendCode.error;

	const submitCode = (event: FormEvent) => {
		event.preventDefault();
		confirmCode.mutate(code);
	};
	const sendNewCode = () => {
		setCode('');
		confirmCode.reset();
		sendCode.mutate();
	};

	return (
		<div className="flex flex-col gap-2 rounded-lg border p-3 text-sm">
			<p>{sendCode.isSuccess ? 'Enter the code we emailed you.' : reason}</p>
			{sendCode.isSuccess ? (
				<form onSubmit={submitCode} className="flex flex-wrap items-center gap-2">
					<Input
						value={code}
						onChange={(event) => setCode(digitsOf(event.target.value))}
						inputMode="numeric"
						autoComplete="one-time-code"
						aria-label="6-digit code"
						className="w-28 tabular-nums"
					/>
					<Button
						type="submit"
						disabled={code.length !== CODE_LENGTH || confirmCode.isPending || confirmCode.isSuccess}
					>
						{confirmCode.isPending ? 'Confirming…' : 'Confirm'}
					</Button>
					<Button type="button" variant="ghost" onClick={sendNewCode}>
						Send a new code
					</Button>
				</form>
			) : (
				<Button className="self-start" disabled={sendCode.isPending} onClick={sendNewCode}>
					{sendCode.isPending ? 'Sending…' : 'Email me a code'}
				</Button>
			)}
			{error && (
				<p className="text-destructive" role="alert">
					{error.message}
				</p>
			)}
		</div>
	);
}
