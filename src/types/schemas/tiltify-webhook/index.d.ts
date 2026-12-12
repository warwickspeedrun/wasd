/* eslint-disable */
// @ts-ignore
export * from './login';
// @ts-ignore
export * from './status';

export type Replicants = {
    "login": import("./login").Login,
    "status": import("./status").Status
}
