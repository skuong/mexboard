import { useCustomerState } from '@/features/subscription/hooks/use-customer-state';
import { describePlan } from '@/features/subscription/lib/describe-plan';

const CONSEQUENCES = [
	'Your account, devices and everything waiting on our server are deleted.',
	'Slides you published or shared go offline, and you lose slides others shared with you.',
	'Your other devices are signed out. Clips and drawings saved on your devices stay there.',
];

const FOCUS_ENDS =
	'Focus ends now, and you lose the rest of the time you paid for. If you want a refund for a payment from the past 14 days, ask for it first.';

export function DeletionConsequences() {
	const { data: customerState } = useCustomerState();
	const hasFocus = describePlan(customerState) === 'focus';
	const consequences = hasFocus ? [FOCUS_ENDS, ...CONSEQUENCES] : CONSEQUENCES;

	return (
		<ul className="flex list-disc flex-col gap-2 rounded-4xl border bg-card py-4 pr-4 pl-8 text-sm">
			{consequences.map((consequence) => (
				<li key={consequence}>{consequence}</li>
			))}
		</ul>
	);
}
