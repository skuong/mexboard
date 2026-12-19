import { openUrl } from '@tauri-apps/plugin-opener';
import { useId } from 'react';
import { Switch } from '@/components/ui/switch';
import { PRIVACY_POLICY_URL, TERMS_OF_USE_URL } from '@/features/auth/legal-pages';

type LegalAgreementSwitchProps = {
	hasAgreed: boolean;
	onHasAgreedChange: (hasAgreed: boolean) => void;
};

/**
 * "I agree to the Terms of use and Privacy policy", with a switch that starts
 * off. The links open the pages in the browser and don't flip the switch.
 */
export function LegalAgreementSwitch({ hasAgreed, onHasAgreedChange }: LegalAgreementSwitchProps) {
	const labelId = useId();

	return (
		<div className="flex w-full items-center gap-3 text-left">
			<Switch
				checked={hasAgreed}
				onCheckedChange={onHasAgreedChange}
				aria-labelledby={labelId}
				className="cursor-pointer"
			/>
			<p id={labelId} className="text-xs text-muted-foreground">
				I agree to the <LegalPageLink url={TERMS_OF_USE_URL}>Terms of use</LegalPageLink> and{' '}
				<LegalPageLink url={PRIVACY_POLICY_URL}>Privacy policy</LegalPageLink>
			</p>
		</div>
	);
}

function LegalPageLink({ url, children }: { url: string; children: string }) {
	return (
		<button
			type="button"
			onClick={() => void openUrl(url)}
			className="cursor-pointer text-foreground underline underline-offset-2"
		>
			{children}
		</button>
	);
}
