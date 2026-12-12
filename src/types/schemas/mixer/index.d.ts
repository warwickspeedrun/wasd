/* eslint-disable */
// @ts-ignore
export * from './channels';
// @ts-ignore
export * from './login';
// @ts-ignore
export * from './muted';
// @ts-ignore
export * from './status';
// @ts-ignore
export * from './techMuted';

export type Replicants = {
    "channels": import("./channels").Channels,
    "login": import("./login").Login,
    "muted": import("./muted").Muted,
    "status": import("./status").Status,
    "techMuted": import("./techMuted").TechMuted
}
