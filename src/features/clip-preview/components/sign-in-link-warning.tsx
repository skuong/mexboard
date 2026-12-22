import { ShieldAlert } from 'lucide-react';

/** Shown on links that look like sign-in, reset or invite links. */
export function SignInLinkWarning() {
	return (
		<div className="mb-4 flex gap-2.5 rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
			<ShieldAlert className="mt-0.5 size-4 shrink-0" />
			<p>
				<b>This looks like a sign-in link.</b> Mexboard hasn't opened it. Loading a preview visits
				the link, which can use up a one-time sign-in.
			</p>
		</div>
	);
}
