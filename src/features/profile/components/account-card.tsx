import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { authClient } from '@/features/auth/lib/better-auth-client';
import { useCustomerState } from '@/features/subscription/hooks/use-customer-state';
import { describePlan, PLAN_LABEL } from '@/features/subscription/lib/describe-plan';

/** Who is signed in, and on which plan. */
export function AccountCard() {
	const { data: session } = authClient.useSession();
	const { data: customerState } = useCustomerState();
	const name = customerState?.name ?? session?.user.name ?? '';
	const email = customerState?.email ?? session?.user.email ?? '';

	return (
		<div className="flex items-center gap-3 rounded-4xl border bg-card p-3">
			<Avatar size="lg">
				<AvatarImage src={customerState?.avatarUrl ?? undefined} alt={name} />
				<AvatarFallback>{(name || email).slice(0, 1).toUpperCase()}</AvatarFallback>
			</Avatar>
			<div className="flex min-w-0 flex-1 flex-col">
				<span className="truncate text-sm font-medium">{name || email}</span>
				{name && <span className="truncate text-xs text-muted-foreground">{email}</span>}
			</div>
			{customerState && (
				<Badge variant="secondary">{PLAN_LABEL[describePlan(customerState)]}</Badge>
			)}
		</div>
	);
}
