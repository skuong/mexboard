import type { ShareRole } from '@/bindings';

/** Roles the owner can give someone, with how the Share dialog names them. */
export const GRANTABLE_ROLES = [
	{ role: 'view', label: 'Can view', description: 'Open and present' },
	{ role: 'copy', label: 'Can copy', description: 'Also save an editable copy' },
] as const satisfies readonly { role: ShareRole; label: string; description: string }[];

export type GrantableRole = (typeof GRANTABLE_ROLES)[number]['role'];

export function roleLabel(role: ShareRole) {
	return GRANTABLE_ROLES.find((option) => option.role === role)?.label ?? 'Owner';
}
