import { Input } from '@/components/ui/input';

export const CODE_LENGTH = 6;

const digitsOf = (text: string) => text.replace(/\D/g, '').slice(0, CODE_LENGTH);

type SixDigitCodeInputProps = { code: string; onCodeChange: (code: string) => void };

export function SixDigitCodeInput({ code, onCodeChange }: SixDigitCodeInputProps) {
	return (
		<Input
			value={code}
			onChange={(event) => onCodeChange(digitsOf(event.target.value))}
			inputMode="numeric"
			autoComplete="one-time-code"
			aria-label="6-digit code"
			className="w-28 tabular-nums"
		/>
	);
}
