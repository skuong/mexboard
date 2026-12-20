import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { GRANTABLE_ROLES, type GrantableRole, roleLabel } from '../lib/share-roles';

type RoleMenuProps = {
	role: GrantableRole;
	disabled?: boolean;
	onChange: (role: GrantableRole) => void;
	/** Shows a Remove item under the roles, for people already on the deck. */
	onRemove?: () => void;
};

/** Picks Can view or Can copy, and optionally removes the person. */
export function RoleMenu({ role, disabled, onChange, onRemove }: RoleMenuProps) {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger render={<Button variant="outline" size="sm" disabled={disabled} />}>
				{roleLabel(role)}
				<ChevronDown data-icon="inline-end" />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end">
				{GRANTABLE_ROLES.map((option) => (
					<DropdownMenuItem key={option.role} onClick={() => onChange(option.role)}>
						<span className="flex flex-col">
							<span>{option.label}</span>
							<span className="text-xs text-muted-foreground">{option.description}</span>
						</span>
					</DropdownMenuItem>
				))}
				{onRemove && (
					<>
						<DropdownMenuSeparator />
						<DropdownMenuItem variant="destructive" onClick={onRemove}>
							Remove
						</DropdownMenuItem>
					</>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
