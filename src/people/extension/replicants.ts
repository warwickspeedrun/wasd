import { BundleReplicant } from '@/common/replicants';
import { People, PeopleBank, Socials } from '@/types/schemas/people';

export const people = BundleReplicant("people", "people");
export const socials = BundleReplicant("socials", "people");
export const peopleBank = BundleReplicant("peopleBank", "people");