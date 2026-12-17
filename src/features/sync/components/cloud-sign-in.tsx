import { openUrl } from '@tauri-apps/plugin-opener';
import { Cloud, MailCheck } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { MagicLinkSignInForm } from '@/features/auth/components/magic-link-sign-in-form';

/** Settings > Cloud while signed out: an email box, then a "check your email" note. */
export function CloudSignIn() {
	const [sentToEmail, setSentToEmail] = useState<string | null>(null);

	return (
		<div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
			{sentToEmail ? (
				<>
					<MailCheck className="size-8 text-muted-foreground" />
					<div className="flex flex-col gap-1">
						<h2 className="text-base font-semibold">Check your email</h2>
						<p className="text-sm text-muted-foreground">We sent a link to {sentToEmail}</p>
					</div>
					<Button
						variant="ghost"
						size="sm"
						className="cursor-pointer"
						onClick={() => setSentToEmail(null)}
					>
						Use another email
					</Button>
				</>
			) : (
				<>
					<Cloud className="size-8 text-muted-foreground" />
					<h2 className="text-base font-semibold">Sign in to sync your clips</h2>
					<MagicLinkSignInForm onLinkSent={setSentToEmail} />
					<p className="text-xs text-muted-foreground">
						By signing in you agree to the{' '}
						<LegalLink url="https://mexboard.com/terms-of-service">Terms</LegalLink> and{' '}
						<LegalLink url="https://mexboard.com/privacy-policy">Privacy Policy</LegalLink>.
					</p>
				</>
			)}
		</div>
	);
}

function LegalLink({ url, children }: { url: string; children: string }) {
	return (
		<button
			type="button"
			onClick={() => void openUrl(url)}
			className="cursor-pointer underline underline-offset-2"
		>
			{children}
		</button>
	);
}
