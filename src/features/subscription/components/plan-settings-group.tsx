import { Sparkles } from 'lucide-react';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsButtonRow, SettingsRow } from '@/features/preferences/components/settings-row';
import { useCustomerState } from '@/features/subscription/hooks/use-customer-state';
import { useSubscriptionLinks } from '@/features/subscription/hooks/use-subscription-links';
import { describePlan } from '@/features/subscription/lib/describe-plan';

const FOCUS_PRICES = [
	{ slug: 'Focus-month', label: 'Monthly', price: '$0.99 a month' },
	{ slug: 'Focus-year', label: 'Yearly', price: '$9.99 a year' },
] as const;

const FOCUS_LIMITS =
	'300 synced clips a day, files up to 1 GB, 10 GB of files a month and 50 published presentations.';

export function PlanSettingsGroup() {
	const { data: customerState } = useCustomerState();
	const { isOpening, problem, openCheckout, openPortal } = useSubscriptionLinks();
	const problemNote = problem && (
		<span role="alert" className="text-destructive">
			{problem}
		</span>
	);
	if (!customerState) return null;

	if (describePlan(customerState) === 'focus') {
		return (
			<SettingsGroup title="Plan" footer={problemNote}>
				<SettingsButtonRow
					icon={Sparkles}
					label="Manage Focus plan"
					disabled={isOpening}
					showChevron
					onClick={openPortal}
				/>
			</SettingsGroup>
		);
	}

	return (
		<SettingsGroup
			title="Need more room?"
			footer={problemNote || 'Opens checkout in your browser.'}
		>
			<SettingsRow icon={Sparkles} label="Focus plan" description={FOCUS_LIMITS} />
			{FOCUS_PRICES.map(({ slug, label, price }) => (
				<SettingsButtonRow
					key={slug}
					label={label}
					value={price}
					disabled={isOpening}
					showChevron
					onClick={() => openCheckout(slug)}
				/>
			))}
		</SettingsGroup>
	);
}
