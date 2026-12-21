import type { SharePerson } from '@/bindings';

/** The short line under a person's email in the Share dialog. */
export function describeSharePerson(person: SharePerson): string {
	if (person.role === 'owner') return 'Owner';
	switch (person.state) {
		case 'waitingForAccount':
			return `Invited. Waiting for ${firstName(person)} to set up Mexboard`;
		case 'waitingForKey':
			return `Waiting for ${firstName(person)} to turn on sync in Mexboard`;
		case 'ready':
			return person.hasOpenedCurrentVersion ? 'Opened this version' : 'Can open it';
	}
}

function firstName(person: SharePerson) {
	return person.name?.split(' ')[0] ?? person.email.split('@')[0];
}
