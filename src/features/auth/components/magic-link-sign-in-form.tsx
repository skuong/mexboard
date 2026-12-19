import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Field, FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { LegalAgreementSwitch } from '@/features/auth/components/legal-agreement-switch';
import { sendMagicLink } from '@/features/auth/lib/send-magic-link';
import {
	type MagicLinkSignInSchema,
	magicLinkSignInSchema,
} from '@/features/auth/schema/magic-link-sign-in-schema';

/**
 * Asks for an email and sends a sign-in link to it, once the person has turned
 * on the switch that agrees to the Terms of use and Privacy policy.
 */
export function MagicLinkSignInForm({ onLinkSent }: { onLinkSent: (email: string) => void }) {
	const form = useForm<MagicLinkSignInSchema>({
		resolver: zodResolver(magicLinkSignInSchema),
		defaultValues: { email: '' },
	});
	const [hasAgreedToLegalPages, setHasAgreedToLegalPages] = useState(false);

	const onSubmit = async ({ email }: MagicLinkSignInSchema) => {
		try {
			await sendMagicLink(email);
			onLinkSent(email);
		} catch (error) {
			form.setError('email', { message: error instanceof Error ? error.message : String(error) });
		}
	};

	return (
		<form onSubmit={form.handleSubmit(onSubmit)} className="flex w-full flex-col gap-3">
			<Controller
				name="email"
				control={form.control}
				render={({ field, fieldState }) => (
					<Field data-invalid={fieldState.invalid}>
						<Input
							{...field}
							type="email"
							placeholder="Email"
							aria-label="Email"
							autoComplete="email"
						/>
						{fieldState.invalid && <FieldError errors={[fieldState.error]} />}
					</Field>
				)}
			/>
			<LegalAgreementSwitch
				hasAgreed={hasAgreedToLegalPages}
				onHasAgreedChange={setHasAgreedToLegalPages}
			/>
			<Button
				type="submit"
				className="cursor-pointer"
				disabled={!hasAgreedToLegalPages || form.formState.isSubmitting}
			>
				{form.formState.isSubmitting && <Loader2 className="animate-spin" />}
				Send sign-in link
			</Button>
		</form>
	);
}
