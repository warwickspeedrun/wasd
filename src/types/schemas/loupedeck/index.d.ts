/* eslint-disable */
// @ts-ignore
export * from './display';
// @ts-ignore
export * from './images';
// @ts-ignore
export * from './login';
// @ts-ignore
export * from './status';

export type Replicants = {
    "display": import("./display").Display,
    "images": import("./images").Images,
    "login": import("./login").Login,
    "status": import("./status").Status
}
