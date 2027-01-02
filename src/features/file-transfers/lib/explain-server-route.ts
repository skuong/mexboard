import type { DirectProblem } from '@/bindings';

const CAUSES: Record<DirectProblem, (phoneName: string) => string> = {
	'vpn-on-phone': (name) => `because ${name}'s VPN blocks your own network.`,
	'another-network': (name) => `because ${name} is on another network.`,
	'no-answer': (name) =>
		`because ${name} couldn't reach this computer. A VPN or firewall here may be blocking it.`,
	'broken-off': (name) => `because the connection to ${name} broke off.`,
};

export function explainServerRoute(problem: DirectProblem, phoneName: string, isSent: boolean) {
	const cause = CAUSES[problem](phoneName);
	if (isSent) return `Went through the server, ${cause}`;
	const isStartingOver = problem === 'broken-off';
	return `${isStartingOver ? 'Starting again' : 'Going'} through the server, ${cause}`;
}
