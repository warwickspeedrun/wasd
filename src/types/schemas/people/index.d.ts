/* eslint-disable */
// @ts-ignore
export * from './people';
// @ts-ignore
export * from './peopleBank';
// @ts-ignore
export * from './socials';

export type Replicants = {
    "people": import("./people").People,
    "peopleBank": import("./peopleBank").PeopleBank,
    "socials": import("./socials").Socials
}
