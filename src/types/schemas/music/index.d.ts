/* eslint-disable */
// @ts-ignore
export * from './login';
// @ts-ignore
export * from './musicData';
// @ts-ignore
export * from './status';

export type Replicants = {
    "login": import("./login").Login,
    "musicData": import("./musicData").MusicData,
    "status": import("./status").Status
}
