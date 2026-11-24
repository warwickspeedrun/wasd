import { Replicant } from '@/common/utils';
import { People, PeopleBank, Socials } from '@/types/schemas/people';

export const people = Replicant<People>("people", "people");
export const socials = Replicant<Socials>("socials", "people");
export const peopleBank = Replicant<PeopleBank>("peopleBank", "people");