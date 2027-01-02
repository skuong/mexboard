import { readFileSync } from 'node:fs';

export type StoreIdentity = {
	packageName: string;
	publisher: string;
	publisherDisplayName: string;
	reservedAppName: string;
};

export function readStoreIdentity(identityFile: string): StoreIdentity {
	return JSON.parse(readFileSync(identityFile, 'utf-8'));
}

export function hasPlaceholders(identity: StoreIdentity): boolean {
	return Object.values(identity).some((value) => value.includes('PLACEHOLDER'));
}
