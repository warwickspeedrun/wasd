/* eslint-disable */
// @ts-ignore
export * from './events';
// @ts-ignore
export * from './login';
// @ts-ignore
export * from './status';

export type Replicants = {
    "events": import("./events").Events,
    "login": import("./login").Login,
    "status": import("./status").Status
}
