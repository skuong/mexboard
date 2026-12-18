import { Heart } from 'lucide-react';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsButtonRow, SettingsRow } from '@/features/preferences/components/settings-row';
import { useCustomerState } from '@/features/subscription/hooks/use-customer-state';
import { useSubscriptionLinks } from '@/features/subscription/hooks/use-subscription-links';
import { describePlan } from '@/features/subscription/lib/describe-plan';

const FOCUS_PLANS = [
	{ slug: 'Focus-month', label: 'Monthly', price: '$0.99 a month' },
	{ slug: 'Focus-year', label: 'Yearly', price: '$9.99 a year' },
] as const;

/** Sync is free. Focus is how people pay to support Mexboard. */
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
			<SettingsGroup title="Plan" footer={problemNote || 'Thank you for supporting Mexboard.'}>
				<SettingsButtonRow
					icon={Heart}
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
			title="Support Mexboard"
			footer={problemNote || 'Sync stays free. Focus helps keep Mexboard going.'}
		>
			<SettingsRow icon={Heart} label="Focus plan" description="Opens checkout in your browser" />
			{FOCUS_PLANS.map((plan) => (
				<SettingsButtonRow
					key={plan.slug}
					label={plan.label}
					value={plan.price}
					disabled={isOpening}
					showChevron
					onClick={() => openCheckout(plan.slug)}
				/>
			))}
		</SettingsGroup>
	);
}
