import { describe, expect, it } from 'vitest';
import type { SharePerson } from '@/bindings';
import { describeSharePerson } from './describe-share-person';

const person: SharePerson = {
	id: 'member-1',
	email: 'dara@example.com',
	name: null,
	role: 'view',
	state: 'ready',
	hasOpenedCurrentVersion: false,
};

describe('describeSharePerson', () => {
	it('names the owner', () => {
		expect(describeSharePerson({ ...person, role: 'owner' })).toBe('Owner');
	});

	it('says who still has to set up Mexboard, by the start of their email', () => {
		expect(describeSharePerson({ ...person, state: 'waitingForAccount' })).toBe(
			'Invited. Waiting for dara to set up Mexboard',
		);
	});

	it('says who has an account but no key yet', () => {
		expect(describeSharePerson({ ...person, name: 'Vanna Kim', state: 'waitingForKey' })).toBe(
			'Waiting for Vanna to turn on sync in Mexboard',
		);
	});

	it('says whether someone opened the current version', () => {
		expect(describeSharePerson({ ...person, hasOpenedCurrentVersion: true })).toBe(
			'Opened this version',
		);
		expect(describeSharePerson(person)).toBe('Can open it');
	});
});
