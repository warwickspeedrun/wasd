/* eslint-disable */
// @ts-ignore
export * from './alldonations';
// @ts-ignore
export * from './campaign';
// @ts-ignore
export * from './donations';
// @ts-ignore
export * from './donors';
// @ts-ignore
export * from './login';
// @ts-ignore
export * from './milestones';
// @ts-ignore
export * from './polls';
// @ts-ignore
export * from './rewards';
// @ts-ignore
export * from './schedule';
// @ts-ignore
export * from './status';
// @ts-ignore
export * from './targets';
// @ts-ignore
export * from './total';

export type Replicants = {
    "alldonations": import("./alldonations").Alldonations,
    "campaign": import("./campaign").Campaign,
    "donations": import("./donations").Donations,
    "donors": import("./donors").Donors,
    "login": import("./login").Login,
    "milestones": import("./milestones").Milestones,
    "polls": import("./polls").Polls,
    "rewards": import("./rewards").Rewards,
    "schedule": import("./schedule").Schedule,
    "status": import("./status").Status,
    "targets": import("./targets").Targets,
    "total": import("./total").Total
}
